import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { allProblems } from '../backend/src/data/problems.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const esc = (str) => String(str ?? '').replace(/'/g, "''");

const lines = [
  '-- =============================================================================',
  '-- DevRank Seed Problems - 005_seed_problems.sql',
  `-- Contains ${allProblems.length} original competitive programming problems`,
  '-- Acceptance statistics start at 0 (no fake data).',
  '-- =============================================================================',
  '',
];

for (const p of allProblems) {
  const tagsSql = `ARRAY[${p.tags.map((t) => `'${esc(t)}'`).join(', ')}]::text[]`;
  const langsSql = `ARRAY['python', 'cpp', 'java', 'c']::text[]`;
  const examplesSql = `'${esc(JSON.stringify(p.examples))}'::jsonb`;
  const starterSql = `'${esc(JSON.stringify(p.starter_code))}'::jsonb`;

  lines.push(`-- Problem: ${p.title} (${p.difficulty})`);
  lines.push(`INSERT INTO public.problems (`);
  lines.push(`  slug, title, description, difficulty, category, tags,`);
  lines.push(`  input_format, output_format, constraints, examples, starter_code,`);
  lines.push(`  supported_languages, time_limit_ms, memory_limit_kb, points,`);
  lines.push(`  total_submissions, accepted_submissions, is_published`);
  lines.push(`) VALUES (`);
  lines.push(`  '${esc(p.slug)}', '${esc(p.title)}', '${esc(p.description)}', '${esc(p.difficulty)}', '${esc(p.category)}', ${tagsSql},`);
  lines.push(`  '${esc(p.input_format)}', '${esc(p.output_format)}', '${esc(p.constraints)}', ${examplesSql}, ${starterSql},`);
  lines.push(`  ${langsSql}, ${p.time_limit_ms}, ${p.memory_limit_kb}, ${p.points},`);
  lines.push(`  0, 0, true`);
  lines.push(`) ON CONFLICT (slug) DO NOTHING;`);
  lines.push('');

  p.test_cases.forEach((tc, idx) => {
    lines.push(`INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)`);
    lines.push(`SELECT id, '${esc(tc.input)}', '${esc(tc.expected_output)}', ${tc.is_hidden ? 'true' : 'false'}, '${esc(tc.explanation || '')}', ${idx}`);
    lines.push(`FROM public.problems WHERE slug = '${esc(p.slug)}'`);
    lines.push(`AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = ${idx});`);
  });
  lines.push('');
}

// Seed today's daily challenge to the first Easy problem if none exists
lines.push(`-- Daily Challenge for today (if not already configured)`);
lines.push(`INSERT INTO public.daily_challenges (challenge_date, problem_id, bonus_points)`);
lines.push(`SELECT CURRENT_DATE, id, 25 FROM public.problems WHERE slug = 'signal-pair-sum'`);
lines.push(`ON CONFLICT (challenge_date) DO NOTHING;`);
lines.push('');

const outPath = path.join(__dirname, '005_seed_problems.sql');
fs.writeFileSync(outPath, lines.join('\n'), 'utf8');
console.log(`Generated ${outPath} with ${allProblems.length} problems.`);
