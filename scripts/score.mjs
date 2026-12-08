// Aggregates reviewer scores for one iteration and checks the pass condition:
// every criterion averages >= 9 and no screenshot scores < 7 on Readability.
//
//   node scripts/score.mjs screenshots/iter-01
//
// Inputs: <dir>/shots.json (written by shoot.mjs) and <dir>/reviews/*.json,
// each { reviewer, shots: [{ file, readability, cohesion, fidelity, comfort,
// coverage, comments: [] }] }. Writes <dir>/scores.md.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export const CRITERIA = ['readability', 'cohesion', 'fidelity', 'comfort', 'coverage'];
const PASS_AVG = 9;
const MIN_READABILITY = 7;

const dir = process.argv[2];
if (!dir) throw new Error('usage: node scripts/score.mjs screenshots/iter-NN');

const shots = JSON.parse(readFileSync(join(dir, 'shots.json'), 'utf8')).filter((s) => s.scored);
const reviews = readdirSync(join(dir, 'reviews'))
  .filter((f) => f.endsWith('.json'))
  .map((f) => JSON.parse(readFileSync(join(dir, 'reviews', f), 'utf8')));

const reviewers = [...new Set(reviews.map((r) => r.reviewer))].sort();
const rows = reviews.flatMap((r) => r.shots.map((s) => ({ ...s, reviewer: r.reviewer })));
const byFile = Map.groupBy(rows, (r) => r.file);

// A screenshot every reviewer skipped makes the run inconclusive, never a pass.
const missing = shots.filter((s) => reviewers.some((rv) => !byFile.get(s.file)?.some((r) => r.reviewer === rv)));
const unknown = [...byFile.keys()].filter((f) => !shots.some((s) => s.file === f));
for (const r of rows)
  for (const c of CRITERIA)
    if (!(Number.isFinite(r[c]) && r[c] >= 0 && r[c] <= 10)) throw new Error(`bad ${c} for ${r.file} by ${r.reviewer}`);

const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;
const avg = Object.fromEntries(CRITERIA.map((c) => [c, mean(rows.map((r) => r[c]))]));
const perShot = shots
  .filter((s) => byFile.has(s.file))
  .map((s) => {
    const rs = byFile.get(s.file);
    const scores = Object.fromEntries(CRITERIA.map((c) => [c, mean(rs.map((r) => r[c]))]));
    return { ...s, scores, minReadability: Math.min(...rs.map((r) => r.readability)), total: mean(Object.values(scores)), comments: rs.flatMap((r) => (r.comments ?? []).map((t) => `${r.reviewer}: ${t}`)) };
  })
  .sort((a, b) => a.total - b.total);

const lowReadability = perShot.filter((s) => s.minReadability < MIN_READABILITY);
const failing = CRITERIA.filter((c) => avg[c] < PASS_AVG);
const verdict = missing.length || unknown.length ? 'INCONCLUSIVE' : failing.length || lowReadability.length ? 'FAIL' : 'PASS';

const f1 = (x) => x.toFixed(2);
const md = [
  `# Scores: ${dir.split('/').pop()}`,
  '',
  `Verdict: **${verdict}** (reviewers: ${reviewers.join(', ')}; scored screenshots: ${shots.length})`,
  '',
  '| Criterion | Average | Pass (>= 9) |',
  '|---|---|---|',
  ...CRITERIA.map((c) => `| ${c} | ${f1(avg[c])} | ${avg[c] >= PASS_AVG ? 'yes' : 'no'} |`),
  '',
  `Screenshots with any Readability score below ${MIN_READABILITY}: ${lowReadability.length ? lowReadability.map((s) => s.file).join(', ') : 'none'}`,
  missing.length ? `\nMissing reviews: ${missing.map((s) => s.file).join(', ')}` : '',
  unknown.length ? `\nReviews for unknown files: ${unknown.join(', ')}` : '',
  '',
  '## Per screenshot (lowest first)',
  '',
  '| File | Read | Coh | Fid | Com | Cov | Min read |',
  '|---|---|---|---|---|---|---|',
  ...perShot.map((s) => `| ${s.file} | ${CRITERIA.map((c) => f1(s.scores[c])).join(' | ')} | ${s.minReadability} |`),
  '',
  '## Comments (lowest-scoring screenshots first)',
  '',
  ...perShot.filter((s) => s.comments.length).flatMap((s) => [`### ${s.file} (avg ${f1(s.total)})`, ...s.comments.map((c) => `- ${c}`), '']),
].join('\n');

writeFileSync(join(dir, 'scores.md'), md);
console.log(`${verdict} ${CRITERIA.map((c) => `${c}=${f1(avg[c])}`).join(' ')} lowReadability=${lowReadability.length} missing=${missing.length}`);
