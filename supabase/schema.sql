-- Dokle, bre? Unlimited — central data model
create extension if not exists pgcrypto;

create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  prompt text not null,
  category text not null,
  difficulty smallint not null default 1 check (difficulty between 1 and 5),
  rarity smallint not null default 1 check (rarity between 1 and 5),
  answers text[] not null check (cardinality(answers) > 0),
  explanation text,
  source_url text,
  source_note text,
  status text not null default 'draft' check (status in ('draft','approved','retired')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists questions_pool_idx on public.questions(status, category, rarity);
create unique index if not exists questions_prompt_unique on public.questions(lower(prompt));

create table if not exists public.answer_claims (
  id uuid primary key default gen_random_uuid(),
  normalized_answer text not null unique,
  original_answer text not null,
  question_id uuid references public.questions(id) on delete cascade,
  claimed_by uuid,
  claimed_at timestamptz not null default now()
);
create table if not exists public.players (
  id uuid primary key default gen_random_uuid(),
  display_name text not null,
  created_at timestamptz not null default now()
);
create table if not exists public.vehicles (
  id text primary key,
  name text not null,
  emoji text not null,
  distance_km integer not null check (distance_km >= 0),
  rarity smallint not null default 1 check (rarity between 1 and 5),
  active boolean not null default true
);
create table if not exists public.games (
  id uuid primary key default gen_random_uuid(),
  player_id uuid references public.players(id) on delete set null,
  score integer not null default 0,
  distance_km integer not null default 0,
  correct_count smallint not null default 0,
  question_count smallint not null default 8,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);
create table if not exists public.game_questions (
  game_id uuid not null references public.games(id) on delete cascade,
  question_id uuid not null references public.questions(id),
  position smallint not null,
  primary key(game_id, position),
  unique(game_id, question_id)
);
create table if not exists public.used_questions (
  question_id uuid primary key references public.questions(id) on delete cascade,
  game_id uuid not null references public.games(id) on delete cascade,
  reserved_at timestamptz not null default now()
);

insert into public.vehicles(id,name,emoji,distance_km,rarity) values
 ('student','Student','🎒',12,1),('bicycle','Bicikl','🚲',30,1),('srbijavoz','Srbijavoz','🚆',54,2),
 ('lasta','Lasta','🚌',84,2),('yugo','Yugo','🚗',120,2),('air-serbia','Air Serbia','✈️',150,3),
 ('mitrovic-helicopter','Mitrovićev helikopter','🚁',220,5),('caci','Ćaci','📣',18,2),
 ('bogoljub-bottle','Bogoljubova flaša','🍾',35,3),('blokader','Blokader','🪧',65,3),('samurai','Samuraj','⚔️',105,4)
on conflict(id) do nothing;

-- Atomic reservation: competing sessions cannot reserve the same question.
create or replace function public.reserve_question_batch(batch_size integer default 8)
returns setof public.questions
language plpgsql
security definer
set search_path = public
as $$
declare
  selected_ids uuid[];
  batch_game_id uuid := gen_random_uuid();
begin
  if batch_size < 1 or batch_size > 8 then
    raise exception 'batch_size must be between 1 and 8';
  end if;
  with candidates as (
    select q.id
    from public.questions q
    where q.status = 'approved'
      and not exists (select 1 from public.used_questions u where u.question_id = q.id)
    order by random()
    for update skip locked
    limit batch_size
  )
  select array_agg(id) into selected_ids from candidates;

  if coalesce(cardinality(selected_ids),0) < batch_size then
    raise exception 'Not enough unused approved questions';
  end if;

  insert into public.games(id, question_count) values (batch_game_id, batch_size);
  insert into public.used_questions(question_id, game_id)
  select unnest(selected_ids), batch_game_id;
  insert into public.game_questions(game_id, question_id, position)
  select batch_game_id, question_id, row_number() over ()::smallint
  from unnest(selected_ids) as question_id;
  return query select q.* from public.questions q
    where q.id = any(selected_ids);
end;
$$;

-- Keep answer normalization server-side. A unique index on normalized_answer
-- is the final concurrency guard against global reuse.
create or replace function public.normalize_answer(input text)
returns text language plpgsql immutable
as $$
declare
  value text := lower(trim(input));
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
  return regexp_replace(value, '[^a-z0-9]+', '', 'g');
end;
$$;

alter table public.questions enable row level security;
alter table public.players enable row level security;
alter table public.vehicles enable row level security;
alter table public.games enable row level security;
alter table public.game_questions enable row level security;
alter table public.used_questions enable row level security;
alter table public.answer_claims enable row level security;

-- Never expose question rows to browser clients: answers are stored on the same row.
drop policy if exists "read approved questions" on public.questions;
revoke all on table public.questions from anon, authenticated;
drop policy if exists "read active vehicles" on public.vehicles;
create policy "read active vehicles" on public.vehicles for select using (active=true);
-- Mutations and question delivery are intentionally server-only; never expose service keys in the browser.

-- Question reservation is a trusted server operation, never a browser RPC.
revoke all on function public.reserve_question_batch(integer) from public;
revoke all on function public.reserve_question_batch(integer) from anon;
revoke all on function public.reserve_question_batch(integer) from authenticated;
grant execute on function public.reserve_question_batch(integer) to service_role;
