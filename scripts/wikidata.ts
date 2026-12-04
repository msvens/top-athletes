/**
 * `pnpm data:wikidata "<name>"` or `pnpm data:wikidata Q615`: print matching humans as JSON —
 * QID, description, gender, birth/death years, citizenship with IOC codes, sports, en/sv
 * Wikipedia titles, Commons image, and the slug the rubric would give them. The research skills
 * use this instead of calling the API themselves.
 */
import { lookupPeople } from './lib/wikidata';

const query = process.argv.slice(2).join(' ').trim();
if (!query) {
	console.error('usage: pnpm data:wikidata "<name>" | <QID>');
	process.exit(2);
}

try {
	const people = await lookupPeople(query);
	console.log(JSON.stringify({ query, people }, null, 2));
} catch (e) {
	console.error((e as Error).message);
	process.exit(1);
}
