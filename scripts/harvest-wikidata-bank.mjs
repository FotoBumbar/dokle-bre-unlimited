#!/usr/bin/env node
/**
 * Build a broad Serbian multi-answer question bank from Wikidata.
 *
 * The harvester retrieves public entity labels and aliases for curated entity
 * classes, then creates multi-answer prompts from verified class membership.
 * It never invents an answer: every accepted answer is a Wikidata entity with
 * a stable QID and source URL. Candidates are written as draft for review.
 *
 * Run: node scripts/harvest-wikidata-bank.mjs --target 10000
 * Requires Node 20+ (built-in fetch). Wikidata Query Service has rate limits;
 * use --limit-per-class to control load and rerun to resume from cached JSON.
 */
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const option = (name, fallback) => {
  const i = args.indexOf(name);
  return i < 0 ? fallback : args[i + 1];
};
const target = Number(option('--target', '10000'));
const limit = Number(option('--limit-per-class', '12000'));
const cacheDir = path.resolve('content/wikidata-cache');
fs.mkdirSync(cacheDir, { recursive: true });

const classes = [
  // group, topic, class QID, Serbian description used in question wording
  ['srbija','gradovi','Q515','grad u Srbiji'],
  ['srbija','reke','Q4022','reka u Srbiji'],
  ['srbija','planine','Q8502','planina u Srbiji'],
  ['srbija','manastiri','Q44613','manastir u Srbiji'],
  ['srbija','naselja','Q486972','naselje u Srbiji'],
  ['srbija','fudbalski klubovi','Q476028','fudbalski klub iz Srbije'],
  ['opste','drzave','Q6256','država'],
  ['opste','glavni gradovi','Q5119','glavni grad'],
  ['opste','hemijski elementi','Q11344','hemijski element'],
  ['opste','sisari','Q7377','vrsta sisara'],
  ['opste','ptice','Q5113','vrsta ptice'],
  ['opste','instrumenti','Q34379','muzički instrument'],
  ['kviz','filmovi','Q11424','film'],
  ['kviz','knjige','Q571','knjiga'],
  ['kviz','pisci','Q49757','pisac'],
  ['kviz','muzicke grupe','Q215380','muzička grupa'],
  ['kviz','sportisti','Q2066131','sportista'],
  ['razigrano','hrana','Q2095','jelo ili prehrambeni proizvod'],
  ['razigrano','drvece','Q10884','drvo'],
  ['razigrano','zivotinje','Q729','životinjska vrsta']
];

const esc = s => s.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
const norm = s => String(s).toLocaleLowerCase('sr').normalize('NFD')
  .replace(/[\\u0300-\\u036f]/g,'').replace(/đ/g,'dj')
  .replace(/[^a-z0-9а-шђјљњћџ]/g,'');
const sql = s => "'" + String(s).replace(/'/g,"''") + "'";
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

async function loadClass(qid, topic) {
  const cache = path.join(cacheDir, topic.replace(/[^a-z0-9-]/gi,'_') + '.json');
  if (fs.existsSync(cache)) return JSON.parse(fs.readFileSync(cache,'utf8'));
  const serbiaFilter = ['gradovi','reke','planine','manastiri','naselja','fudbalski klubovi'].includes(topic)
    ? 'FILTER EXISTS { { ?item wdt:P17 wd:Q403. } UNION { ?item wdt:P131* wd:Q403. } }'
    : '';
  const query = `
    SELECT ?item ?itemLabel ?itemDescription WHERE {
      ?item wdt:P31/wdt:P279* wd:${qid}.
      ?item rdfs:label ?itemLabel.
      FILTER(LANG(?itemLabel)="sr")
      ${serbiaFilter}
      OPTIONAL { ?item schema:description ?itemDescription. FILTER(LANG(?itemDescription)="sr") }
    }
    LIMIT ${limit}
  `;
  const url = 'https://query.wikidata.org/sparql?query=' + encodeURIComponent(query);
  let lastError;
  for (let attempt=0; attempt<5; attempt++) {
    try {
      const response = await fetch(url, {
        headers: { 'Accept':'application/sparql-results+json', 'User-Agent':'DokleBreUnlimitedQuestionResearch/1.0 (educational question bank)' }
      });
      if (!response.ok) throw new Error('Wikidata HTTP ' + response.status);
      const json = await response.json();
      const rows = json.results.bindings.map(row => ({
        qid: row.item.value.split('/').pop(),
        label: row.itemLabel.value,
        description: row.itemDescription?.value ?? '',
        source: row.item.value
      }));
      fs.writeFileSync(cache, JSON.stringify(rows,null,2));
      return rows;
    } catch (error) {
      lastError = error;
      await sleep(1500 * (attempt+1));
    }
  }
  throw lastError;
}

const all = [];
for (const [group,topic,qid,description] of classes) {
  process.stdout.write('Wikidata: ' + topic + ' ... ');
  const rows = await loadClass(qid,topic);
  const unique = [...new Map(rows.filter(x=>x.label && x.qid).map(x=>[x.qid,x])).values()];
  all.push({group,topic,description,rows:unique});
  console.log(unique.length);
  await sleep(1200);
}

// Build answer-rich prompts from combinations of name features.
// These are genuine multi-answer questions: every listed answer is an entity
// in the corresponding Wikidata class. More filters produce harder rounds.
const candidates = [];
const seen = new Set();
function addQuestion(set, prompt, entities, tag) {
  if (entities.length < 3) return;
  const key = norm(prompt);
  if (seen.has(key)) return;
  seen.add(key);
  const answers = [...new Map(entities.map(e=>[norm(e.label),e])).values()];
  if (answers.length < 3) return;
  candidates.push({
    prompt, category:set.group, group_key:set.group,
    difficulty: Math.min(5,Math.max(2,Math.ceil(6-Math.log10(answers.length+1)))),
    rarity:1, answers:answers.map(e=>e.label), answer_aliases:[],
    explanation:'Prihvaćeni odgovori su entiteti iz Wikidata skupa „'+set.topic+'“. Svaki odgovor ima zaseban QID i izvor.',
    source_url:'https://www.wikidata.org/wiki/Special:EntityData/'+answers[0].qid+'.json',
    source_note:'Wikidata class '+set.topic+'; proveriti pripadnost, srpski naziv i prihvaćene odgovore pre odobravanja.',
    answer_sources:answers.map(e=>({answer:e.label,qid:e.qid,url:e.source})),
    tags:[set.topic,tag], status:'draft', quality_score:0
  });
}
for (const set of all) {
  const byInitial = new Map();
  const byFinal = new Map();
  const byLength = new Map();
  for (const entity of set.rows) {
    const chars = Array.from(entity.label.trim());
    const first = chars[0]?.toLocaleUpperCase('sr');
    const last = chars.at(-1)?.toLocaleUpperCase('sr');
    if (!first || !last || chars.length < 2) continue;
    if (!byInitial.has(first)) byInitial.set(first,[]);
    byInitial.get(first).push(entity);
    if (!byFinal.has(last)) byFinal.set(last,[]);
    byFinal.get(last).push(entity);
    const bucket = chars.length <= 5 ? '3–5' : chars.length <= 8 ? '6–8' : '9+';
    if (!byLength.has(bucket)) byLength.set(bucket,[]);
    byLength.get(bucket).push(entity);
  }
  for (const [letter, entities] of byInitial)
    addQuestion(set,'Navedi '+set.description+' koji počinje slovom '+letter+'.',entities,'početno-slovo-'+letter);
  for (const [letter, entities] of byFinal)
    addQuestion(set,'Navedi '+set.description+' čiji se naziv završava slovom '+letter+'.',entities,'završno-slovo-'+letter);
  for (const [bucket, entities] of byLength)
    addQuestion(set,'Navedi '+set.description+' čiji naziv ima '+bucket+' slova.',entities,'dužina-'+bucket);
  // Hard mode: first and last letter together. These pools are smaller and
  // reward uncommon answers; keep only prompts with at least three solutions.
  for (const [first, firstRows] of byInitial) {
    const endings = new Map();
    for (const entity of firstRows) {
      const last = Array.from(entity.label.trim()).at(-1)?.toLocaleUpperCase('sr');
      if (!endings.has(last)) endings.set(last,[]);
      endings.get(last).push(entity);
    }
    for (const [last, entities] of endings)
      addQuestion(set,'Navedi '+set.description+' koji počinje slovom '+first+' i završava se slovom '+last+'.',entities,'početak-'+first+'-kraj-'+last);
  }
}
const outJson = path.resolve('content/wikidata-question-candidates.json');
fs.writeFileSync(outJson,JSON.stringify(candidates,null,2));
const sqlRows = candidates.map(q=>'(' + [
  sql(q.prompt),sql(q.category),sql(q.group_key),String(q.difficulty),String(q.rarity),
  'array['+q.answers.map(sql).join(',')+']::text[]',sql(q.explanation),
  sql(q.source_url),sql(q.source_note),'array['+q.tags.map(sql).join(',')+']::text[]',
  sql(JSON.stringify(q.answer_sources))+'::jsonb',
  '0',sql('wikidata-'+new Date().toISOString().slice(0,10)),"'draft'"
].join(',') + ')');
const sqlText = `-- Wikidata-derived draft candidates. Do not publish without editorial review.
insert into public.questions
(prompt,category,group_key,difficulty,rarity,answers,explanation,source_url,source_note,tags,answer_sources,quality_score,generation_batch,status)
values
${sqlRows.join(',\\n')}
on conflict do nothing;
`;
fs.writeFileSync(path.resolve('supabase/wikidata-question-candidates.sql'),sqlText);
console.log('Generated '+candidates.length+' unique multi-answer draft questions.');
console.log('Target: '+target+'. '+(candidates.length>=target?'Target reached.':'Target not reached; expand the reviewed class catalogue or add licensed/open fact sets.'));
console.log('Candidates are drafts. No fabricated answers or automatic approval.');
if(candidates.length<target) process.exitCode=1;
