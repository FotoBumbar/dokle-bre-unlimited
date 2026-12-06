-- 2026-12-07: response-driven rarity, quality-gated question bank and secure game APIs.
-- Additive migration: preserves existing tables and visual frontend.
alter table public.questions
  add column if not exists group_key text,
  add column if not exists tags text[] not null default '{}',
  add column if not exists answer_aliases text[] not null default '{}',
  add column if not exists answer_count integer not null default 0,
  add column if not exists reviewed_at timestamptz,
  add column if not exists reviewed_by text,
  add column if not exists generation_batch text,
  add column if not exists quality_score smallint not null default 0 check (quality_score between 0 and 100);

-- Keep the original four groups. Specific topics are tags, never replacement categories.
update public.questions
set group_key = case
  when lower(category) in ('srbija','geografija','istorija','sport','kultura') then 'srbija'
  when lower(category) in ('opšte','opste','opšta kultura','opsta kultura','nauka','priroda') then 'opste'
  when lower(category) in ('razigrano','jezik','zanimljivosti','asocijacije') then 'razigrano'
  else 'kviz'
end
where group_key is null;

alter table public.questions alter column group_key set default 'opste';
alter table public.questions drop constraint if exists questions_group_key_check;
alter table public.questions add constraint questions_group_key_check
  check (group_key in ('srbija','opste','razigrano','kviz'));

create index if not exists questions_approved_group_idx
  on public.questions(status, group_key, difficulty) where status='approved';

-- Every submitted answer contributes to the real answer distribution.
-- We deliberately do NOT make normalized_answer globally unique: the same valid
-- answer may be given by many players; frequency is the point of the game.
create table if not exists public.question_responses (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references public.games(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  player_id uuid references public.players(id) on delete set null,
  normalized_answer text not null,
  raw_answer text not null,
  is_correct boolean not null default false,
  elapsed_ms integer not null check (elapsed_ms between 0 and 25000),
  created_at timestamptz not null default now()
);
create index if not exists question_responses_distribution_idx
  on public.question_responses(question_id, normalized_answer);
create index if not exists question_responses_player_idx
  on public.question_responses(player_id, created_at desc);

-- Rarity is based on the share of players who gave the same normalized answer
-- to this exact question, not on an editor-assigned "rarity" star rating.
create or replace function public.distance_for_answer_share(answer_share numeric)
returns integer language sql immutable as $$
  select case
    when answer_share > 20 then 12
    when answer_share > 10 then 30
    when answer_share > 5 then 54
    when answer_share > 2 then 84
    when answer_share > 0.5 then 120
    when answer_share > 0.1 then 150
    else 220
  end;
$$;

-- Normalize Serbian Latin/Cyrillic consistently for answer matching.
create or replace function public.normalize_serbian_answer(input text)
returns text language plpgsql immutable as $$
declare value text := lower(trim(coalesce(input,'')));
begin
  value := replace(value,'љ','lj'); value := replace(value,'њ','nj');
  value := replace(value,'џ','dz'); value := replace(value,'ђ','dj');
  value := replace(value,'ћ','c'); value := replace(value,'ч','c');
  value := replace(value,'ш','s'); value := replace(value,'ж','z');
  value := replace(value,'ц','c'); value := replace(value,'ј','j');
  value := replace(value,'а','a'); value := replace(value,'б','b');
  value := replace(value,'в','v'); value := replace(value,'г','g');
  value := replace(value,'д','d'); value := replace(value,'е','e');
  value := replace(value,'з','z'); value := replace(value,'и','i');
  value := replace(value,'к','k'); value := replace(value,'л','l');
  value := replace(value,'м','m'); value := replace(value,'н','n');
  value := replace(value,'о','o'); value := replace(value,'п','p');
  value := replace(value,'р','r'); value := replace(value,'с','s');
  value := replace(value,'т','t'); value := replace(value,'у','u');
  value := replace(value,'ф','f'); value := replace(value,'х','h');
  value := replace(value,'đ','dj');
  value := translate(value,'čćšž','ccsz');
  return regexp_replace(value,'[^a-z0-9]+','','g');
end;
$$;

-- Remove the old unique answer claim constraint: answers must be repeatable so
-- the game can measure how rare they are. Preserve the table for compatibility.
drop index if exists public.answer_claims_normalized_answer_key;
alter table public.answer_claims drop constraint if exists answer_claims_normalized_answer_key;

-- Quality gate: generated candidates stay draft until human/editorial approval.
create or replace function public.approve_question(question_uuid uuid, score smallint, reviewer text)
returns void language plpgsql security definer set search_path=public as $$
begin
  if score < 80 or score > 100 then
    raise exception 'Question quality score must be between 80 and 100';
  end if;
  update public.questions
  set status='approved', quality_score=score, reviewed_at=now(), reviewed_by=reviewer
  where id=question_uuid and status='draft';
  if not found then raise exception 'Draft question not found'; end if;
end;
$$;

alter table public.question_responses enable row level security;
revoke all on public.question_responses from anon, authenticated;
revoke all on function public.approve_question(uuid,smallint,text) from public, anon, authenticated;
grant execute on function public.approve_question(uuid,smallint,text) to service_role;
revoke all on function public.distance_for_answer_share(numeric) from public, anon, authenticated;
grant execute on function public.distance_for_answer_share(numeric) to service_role;
revoke all on function public.normalize_serbian_answer(text) from public, anon, authenticated;
grant execute on function public.normalize_serbian_answer(text) to service_role;

comment on table public.question_responses is
  'Private raw answer events used to calculate live answer rarity. Never expose answer distributions before a round closes.';
comment on column public.questions.group_key is
  'One of the four fixed game groups: srbija, opste, razigrano, kviz. Topics belong in tags.';

-- One server-side submission endpoint: validates aliases, records real answer
-- frequency and returns the rarity-based distance. Called only with service_role.
create or replace function public.record_question_response(
  p_game_id uuid,
  p_question_id uuid,
  p_player_id uuid,
  p_raw_answer text,
  p_elapsed_ms integer
)
returns table(is_correct boolean, answer_share numeric, base_km integer, speed_multiplier numeric, earned_km integer)
language plpgsql security definer set search_path=public as $$
declare
  q public.questions%rowtype;
  normalized text;
  total_correct integer;
  same_answer integer;
  multiplier numeric;
begin
  if p_elapsed_ms < 0 or p_elapsed_ms > 25000 then
    raise exception 'Elapsed time must be between 0 and 25000ms';
  end if;
  select * into q from public.questions where id=p_question_id and status='approved';
  if not found then raise exception 'Question is not available'; end if;
  if not exists (select 1 from public.game_questions
                 where game_id=p_game_id and question_id=p_question_id) then
    raise exception 'Question does not belong to this game';
  end if;
  normalized := public.normalize_serbian_answer(p_raw_answer);
  if normalized = '' then raise exception 'Answer cannot be empty'; end if;

  is_correct := exists (
    select 1 from unnest(coalesce(q.answers,'{}'::text[]) || coalesce(q.answer_aliases,'{}'::text[])) a
    where public.normalize_serbian_answer(a)=normalized
  );

  insert into public.question_responses(game_id,question_id,player_id,normalized_answer,raw_answer,is_correct,elapsed_ms)
  values(p_game_id,p_question_id,p_player_id,normalized,left(p_raw_answer,300),is_correct,p_elapsed_ms);

  if not is_correct then
    answer_share := 100;
    base_km := 0;
    speed_multiplier := 0;
    earned_km := 0;
    return next; return;
  end if;

  select count(*) into total_correct from public.question_responses
    where question_id=p_question_id and is_correct=true;
  select count(*) into same_answer from public.question_responses
    where question_id=p_question_id and is_correct=true and normalized_answer=normalized;
  answer_share := (same_answer::numeric / greatest(total_correct,1)::numeric) * 100;
  base_km := public.distance_for_answer_share(answer_share);
  multiplier := case
    when p_elapsed_ms <= 5000 then 1.30
    when p_elapsed_ms <= 12000 then 1.15
    when p_elapsed_ms <= 20000 then 1.00
    else 0.90
  end;
  speed_multiplier := multiplier;
  earned_km := round(base_km * multiplier)::integer;
  return next;
end;
$$;

revoke all on function public.record_question_response(uuid,uuid,uuid,text,integer) from public, anon, authenticated;
grant execute on function public.record_question_response(uuid,uuid,uuid,text,integer) to service_role;

-- Start a balanced 8-question round: exactly two from each original group.
-- All selection and reservation happens in one transaction.
create or replace function public.start_balanced_game(p_player_id uuid)
returns table(game_id uuid, questions jsonb)
language plpgsql security definer set search_path=public as $$
declare
  new_game uuid := gen_random_uuid();
  group_name text;
  picked uuid[];
  qrow record;
  pos smallint := 0;
  all_questions jsonb := '[]'::jsonb;
begin
  if not exists(select 1 from public.players where id=p_player_id) then
    raise exception 'Player not found';
  end if;
  insert into public.games(id,player_id,question_count) values(new_game,p_player_id,8);

  foreach group_name in array array['srbija','opste','razigrano','kviz'] loop
    picked := array[]::uuid[];
    for qrow in
      select q.id, q.prompt, q.group_key, q.difficulty, q.explanation
      from public.questions q
      where q.status='approved' and q.group_key=group_name
        and not exists(select 1 from public.used_questions u where u.question_id=q.id)
      order by random()
      for update skip locked
      limit 2
    loop
      pos := pos + 1;
      picked := array_append(picked,qrow.id);
      insert into public.used_questions(question_id,game_id) values(qrow.id,new_game);
      insert into public.game_questions(game_id,question_id,position) values(new_game,qrow.id,pos);
      all_questions := all_questions || jsonb_build_array(jsonb_build_object(
        'id',qrow.id,'prompt',qrow.prompt,'category',qrow.group_key,
        'difficulty',qrow.difficulty,'explanation',qrow.explanation
      ));
    end loop;
    if cardinality(picked) <> 2 then
      raise exception 'Not enough unused approved questions in group %',group_name;
    end if;
  end loop;
  return query select new_game,all_questions;
end;
$$;

revoke all on function public.start_balanced_game(uuid) from public, anon, authenticated;
grant execute on function public.start_balanced_game(uuid) to service_role;

-- Preserve per-answer provenance, not just one source for the whole question.
alter table public.questions
  add column if not exists answer_sources jsonb not null default '[]'::jsonb;

-- Count people, not raw submissions. One player can contribute only one
-- accepted answer per question in a game, preventing retry spam from skewing rarity.
create unique index if not exists question_responses_one_correct_per_game
  on public.question_responses(game_id,question_id) where is_correct=true;

create or replace function public.record_question_response(
  p_game_id uuid,
  p_question_id uuid,
  p_player_id uuid,
  p_raw_answer text,
  p_elapsed_ms integer
)
returns table(is_correct boolean, answer_share numeric, base_km integer, speed_multiplier numeric, earned_km integer)
language plpgsql security definer set search_path=public as $$
declare
  q public.questions%rowtype;
  normalized text;
  total_correct integer;
  same_answer integer;
  multiplier numeric;
begin
  if p_player_id is null then raise exception 'A player id is required for fair rarity scoring'; end if;
  if p_elapsed_ms < 0 or p_elapsed_ms > 25000 then
    raise exception 'Elapsed time must be between 0 and 25000ms';
  end if;
  select * into q from public.questions where id=p_question_id and status='approved';
  if not found then raise exception 'Question is not available'; end if;
  if not exists(select 1 from public.game_questions where game_id=p_game_id and question_id=p_question_id) then
    raise exception 'Question does not belong to this game';
  end if;
  if exists(select 1 from public.question_responses where game_id=p_game_id and question_id=p_question_id and is_correct=true) then
    raise exception 'This question has already been answered correctly in this game';
  end if;

  normalized := public.normalize_serbian_answer(p_raw_answer);
  if normalized = '' then raise exception 'Answer cannot be empty'; end if;
  is_correct := exists (
    select 1 from unnest(coalesce(q.answers,'{}'::text[]) || coalesce(q.answer_aliases,'{}'::text[])) a
    where public.normalize_serbian_answer(a)=normalized
  );
  insert into public.question_responses(game_id,question_id,player_id,normalized_answer,raw_answer,is_correct,elapsed_ms)
  values(p_game_id,p_question_id,p_player_id,normalized,left(p_raw_answer,300),is_correct,p_elapsed_ms);

  if not is_correct then
    answer_share := 100; base_km := 0; speed_multiplier := 0; earned_km := 0;
    return next; return;
  end if;
  select count(distinct player_id) into total_correct from public.question_responses
    where question_id=p_question_id and is_correct=true;
  select count(distinct player_id) into same_answer from public.question_responses
    where question_id=p_question_id and is_correct=true and normalized_answer=normalized;
  answer_share := (same_answer::numeric / greatest(total_correct,1)::numeric) * 100;
  base_km := public.distance_for_answer_share(answer_share);
  multiplier := case when p_elapsed_ms<=5000 then 1.30 when p_elapsed_ms<=12000 then 1.15
    when p_elapsed_ms<=20000 then 1.00 else 0.90 end;
  speed_multiplier := multiplier;
  earned_km := round(base_km*multiplier)::integer;
  return next;
end;
$$;
