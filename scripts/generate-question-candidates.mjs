#!/usr/bin/env node
/**
 * Question-bank candidate generator.
 *
 * Input: JSON array of editorially curated source facts. Each fact must include:
 * { group, topic, prompt, answers: string[], explanation, sourceUrl, sourceNote,
 *   difficulty: 1..5, tags?: string[] }
 *
 * Output: SQL INSERT statements with status='draft'. Nothing is published
 * automatically. This is intentional: 10,000 unreviewed hallucinations would
 * ruin the game. Use --target 10000 to require at least 10k distinct candidates.
 *
 * Usage:
 *   node scripts/generate-question-candidates.mjs content/facts.json
 *   node scripts/generate-question-candidates.mjs content/facts.json --target 10000
 */
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const inputPath = args.find(a => !a.startsWith('--'));
const targetArg = args.indexOf('--target');
const target = targetArg >= 0 ? Number(args[targetArg + 1]) : 1;
if (!inputPath) {
  console.error('Usage: node scripts/generate-question-candidates.mjs content/facts.json [--target 10000]');
  process.exit(2);
}
const facts = JSON.parse(fs.readFileSync(inputPath, 'utf8'));
if (!Array.isArray(facts)) throw new Error('Input must be a JSON array.');
const allowed = new Set(['srbija','opste','razigrano','kviz']);
const clean = value => String(value ?? '').trim();
const sql = value => "'" + String(value).replace(/'/g, "''") + "'";
const norm = value => clean(value).toLocaleLowerCase('sr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9а-шђјљњћџ]/g,'');
const seen = new Set();
const rows = [];
for (const [i, fact] of facts.entries()) {
  const group = clean(fact.group).toLowerCase();
  const prompt = clean(fact.prompt);
  const answers = [...new Set((fact.answers ?? []).map(clean).filter(Boolean))];
  const explanation = clean(fact.explanation);
  const sourceUrl = clean(fact.sourceUrl);
  const sourceNote = clean(fact.sourceNote);
  const difficulty = Number(fact.difficulty);
  if (!allowed.has(group)) throw new Error('Fact #' + i + ': invalid group ' + group);
  if (prompt.length < 25 || answers.length < 2 || !explanation || !sourceUrl || !/^https:\/\//.test(sourceUrl)) {
    throw new Error('Fact #' + i + ': requires a substantial prompt, 2+ accepted answers, explanation and HTTPS source.');
  }
  if (!Number.isInteger(difficulty) || difficulty < 1 || difficulty > 5) throw new Error('Fact #' + i + ': difficulty must be 1..5.');
  const key = norm(prompt);
  if (seen.has(key)) continue;
  seen.add(key);
  const tags = (fact.tags ?? []).map(clean).filter(Boolean);
  rows.push('(' + [
    sql(prompt), sql(group), sql(group), String(difficulty),
    'array[' + answers.map(sql).join(',') + ']::text[]',
    sql(explanation), sql(sourceUrl), sql(sourceNote),
    'array[' + tags.map(sql).join(',') + ']::text[]',
    sql('generated-' + new Date().toISOString().slice(0,10)),
    "'draft'", '0'
  ].join(',') + ')');
}
if (rows.length < target) {
  console.error('Only ' + rows.length + ' unique, source-backed candidates supplied; target is ' + target + '. No fake filler was generated.');
  process.exit(1);
}
const output = `-- Generated candidates. All remain draft pending editorial review.
insert into public.questions
(prompt,category,group_key,difficulty,answers,explanation,source_url,source_note,tags,generation_batch,status,quality_score)
values
${rows.join(',\n')}
on conflict do nothing;
`;
const out = path.resolve('supabase/generated-question-candidates.sql');
fs.writeFileSync(out, output);
console.log('Wrote ' + rows.length + ' unique draft candidates to ' + out);
console.log('Approved: 0. Run editorial checks and approve only verified items scoring at least 80/100.');
