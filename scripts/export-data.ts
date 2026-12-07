/**
 * `pnpm data:export` (also run before `dev` and `build`): validates data/ and writes what the
 * site fetches at runtime to static/data/ (gitignored, regenerated on every build):
 *
 *   ranking.json            slim athletes + sport names + countries, for the ranking
 *   sports.json             full sport values, for the sport pages and the scoring context
 *   credits.json            photo attributions
 *   athletes/<slug>.json    one full athlete file, fetched by its page
 */
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { credits, rankingData } from '../src/lib/data/export';
import { loadDataset } from './lib/data';

const OUT = join(import.meta.dirname, '..', 'static', 'data');
const data = loadDataset();
const athletes = data.athletes.map((a) => a.athlete);

rmSync(OUT, { recursive: true, force: true });
mkdirSync(join(OUT, 'athletes'), { recursive: true });
const write = (path: string, value: unknown) =>
	writeFileSync(join(OUT, path), JSON.stringify(value));

write('ranking.json', rankingData(athletes, data.sports, data.countries));
write('sports.json', data.sports);
write('credits.json', credits(athletes));
for (const a of athletes) write(join('athletes', `${a.slug}.json`), a);
console.log(
	`data:export: ${athletes.length} athletes, ${data.sports.length} sports → static/data/`
);
