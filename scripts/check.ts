/**
 * `pnpm data:check <slug…> [--network]` | `pnpm data:check --sport <id>`: everything an unattended research run needs to know
 * about the athlete files it just wrote. Schema and cross-file checks (as data:validate) plus
 * the rubric lints; with --network also the Wikidata identity (one lookup), and with --sources
 * whether every source URL answers (slow; not used by the pipeline).
 * `--sport` instead checks peak scarcity and longevity balance across that sport's athletes
 * (rubric "Scarcity" and "Longevity").
 * Exits 1 with a list of problems, so a skill can fix them and run it again.
 */
import { parseArgs } from 'node:util';
import { crossCheck } from '../src/lib/model/validate';
import { loadDatasetLenient } from './lib/data';
import {
	lintAgainstWikidata,
	lintAthlete,
	lintLongevityBalance,
	lintPeakScarcity
} from './lib/lint';
import { lookupPeople } from './lib/wikidata';

const { values: args, positionals: slugs } = parseArgs({
	options: {
		network: { type: 'boolean', default: false },
		sources: { type: 'boolean', default: false },
		sport: { type: 'string' }
	},
	allowPositionals: true
});

if (slugs.length === 0 && !args.sport) {
	console.error('usage: pnpm data:check <slug…> [--network] [--sources] | --sport <id>');
	process.exit(2);
}

async function sourceProblem(url: string): Promise<string | null> {
	try {
		const res = await fetch(url, {
			method: 'GET',
			redirect: 'follow',
			headers: { 'User-Agent': 'top-athletes-data-scripts/0.1' },
			signal: AbortSignal.timeout(15_000)
		});
		// Many sites block bots with 403/429; only a missing page is a real problem.
		return res.status === 404 || res.status === 410 ? `source ${url} returns ${res.status}` : null;
	} catch (e) {
		return `source ${url} is unreachable (${(e as Error).message})`;
	}
}

// Lenient: other research runs may be mid-write on their own files; only the requested ones count.
let loaded;
try {
	loaded = loadDatasetLenient();
} catch (e) {
	console.error((e as Error).message);
	process.exit(1);
}
const { data, invalid } = loaded;

const problems: string[] = [];
if (args.sport) {
	const sport = data.athletes.map((a) => a.athlete).filter((a) => a.sport === args.sport);
	if (sport.length === 0) problems.push(`no athletes in sport ${args.sport}`);
	problems.push(
		...lintPeakScarcity(sport, new Set(data.sports.filter((s) => s.multiEvent).map((s) => s.id)))
	);
	problems.push(...lintLongevityBalance(sport));
}
for (const slug of slugs) {
	const where = `athletes/${slug}.json`;
	const entry = data.athletes.find((a) => a.file === `${slug}.json`);
	const schemaError = invalid.get(`${slug}.json`);
	if (schemaError) {
		problems.push(schemaError);
		continue;
	}
	if (!entry) {
		problems.push(`${where}: no such file`);
		continue;
	}
	problems.push(...crossCheck(data).filter((p) => p.includes(where)));
	problems.push(...lintAthlete(entry.athlete).map((p) => `${where}: ${p}`));

	if (args.network) {
		const [person] = await lookupPeople(entry.athlete.id);
		if (!person) problems.push(`${where}: ${entry.athlete.id} is not a human on Wikidata`);
		else problems.push(...lintAgainstWikidata(entry.athlete, person).map((p) => `${where}: ${p}`));
	}
	if (args.sources) {
		for (const { source } of entry.athlete.achievements) {
			const p = await sourceProblem(source);
			if (p) problems.push(`${where}: ${p}`);
		}
	}
}

if (problems.length) {
	console.error(`${problems.length} problem(s):\n` + problems.map((p) => `  - ${p}`).join('\n'));
	process.exit(1);
}
console.log(
	`ok: ${args.sport ? `sport ${args.sport} ` : ''}${slugs.join(', ')}${args.network ? ' (incl. network checks)' : ''}`
);
