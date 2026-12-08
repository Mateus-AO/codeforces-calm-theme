// Splits an iteration's scored screenshots into review shards, keeping each
// page's shots together so a reviewer sees a page in both modes.
//
//   node scripts/shards.mjs screenshots/iter-01 4  -> writes shards.json
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [dir, count = '4'] = process.argv.slice(2);
const shots = JSON.parse(readFileSync(join(dir, 'shots.json'), 'utf8'));
const byPage = Map.groupBy(shots.filter((s) => s.scored), (s) => s.pageId);
const shards = Array.from({ length: Number(count) }, () => []);
for (const group of [...byPage.values()].sort((a, b) => b.length - a.length)) {
  shards.sort((a, b) => a.length - b.length)[0].push(...group.map((s) => s.file));
}
const baselines = shots.filter((s) => !s.scored).map((s) => s.file);
writeFileSync(join(dir, 'shards.json'), JSON.stringify({ baselines, shards }, null, 2));
console.log(shards.map((s, i) => `shard ${i + 1}: ${s.length}`).join(', '), `| baselines: ${baselines.join(', ')}`);
