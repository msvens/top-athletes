/**
 * Minimal, polite Wikidata/Commons API client for the data scripts: a generic User-Agent,
 * at most one request in flight per process with a short gap, and retries on 429/5xx.
 */
import {
	countryCodes,
	summarisePerson,
	type PersonSummary,
	type WikidataEntity
} from './wikidataParse';

const WIKIDATA_API = 'https://www.wikidata.org/w/api.php';
const USER_AGENT = 'top-athletes-data-scripts/0.1 (https://github.com/msvens/top-athletes)';
const GAP_MS = 300;

let last = 0;
let chain: Promise<unknown> = Promise.resolve();

/** GET a URL as JSON, serialised and throttled across the whole process. */
export function getJson<T>(url: string): Promise<T> {
	const run = async (): Promise<T> => {
		for (let attempt = 0; ; attempt++) {
			const wait = last + GAP_MS - Date.now();
			if (wait > 0) await new Promise((r) => setTimeout(r, wait));
			last = Date.now();
			const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
			if (res.ok) return (await res.json()) as T;
			if ((res.status === 429 || res.status >= 500) && attempt < 5) {
				const retryAfter = Number(res.headers.get('retry-after')) || 2 ** attempt * 2;
				await new Promise((r) => setTimeout(r, retryAfter * 1000));
				continue;
			}
			throw new Error(`${res.status} ${res.statusText} for ${url}`);
		}
	};
	const next = chain.then(run, run);
	chain = next.catch(() => undefined);
	return next;
}

function apiUrl(params: Record<string, string>): string {
	return `${WIKIDATA_API}?${new URLSearchParams({ format: 'json', ...params })}`;
}

export async function getEntities(ids: string[]): Promise<WikidataEntity[]> {
	if (ids.length === 0) return [];
	const out: WikidataEntity[] = [];
	for (let i = 0; i < ids.length; i += 50) {
		const res = await getJson<{ entities: Record<string, WikidataEntity> }>(
			apiUrl({
				action: 'wbgetentities',
				ids: ids.slice(i, i + 50).join('|'),
				props: 'labels|descriptions|aliases|claims|sitelinks',
				// 'mul' holds labels shared by all languages; many entities no longer repeat them in 'en'.
				languages: 'en|mul',
				sitefilter: 'enwiki|svwiki'
			})
		);
		out.push(...Object.values(res.entities).filter((e) => !('missing' in e)));
	}
	return out;
}

export async function searchIds(query: string, limit = 7): Promise<string[]> {
	const res = await getJson<{ search: { id: string }[] }>(
		apiUrl({
			action: 'wbsearchentities',
			search: query,
			language: 'en',
			type: 'item',
			limit: String(limit)
		})
	);
	return res.search.map((s) => s.id);
}

export interface PersonLookup extends PersonSummary {
	/** Citizenship resolved to IOC codes where Wikidata has one (P984). */
	countries: { qid: string; label: string | null; ioc: string | null }[];
}

/** Humans matching a name (or a single QID), with citizenship resolved to IOC codes. */
export async function lookupPeople(query: string): Promise<PersonLookup[]> {
	const ids = /^Q\d+$/.test(query) ? [query] : await searchIds(query);
	const people = (await getEntities(ids)).map(summarisePerson).filter((p) => p.isHuman);
	const countryIds = [...new Set(people.flatMap((p) => p.citizenship))];
	const codes = countryCodes(await getEntities(countryIds));
	return people.map((p) => ({
		...p,
		countries: p.citizenship.map((qid) => ({ qid, ...(codes[qid] ?? { label: null, ioc: null }) }))
	}));
}

/** Many entities at once (50 per request), keyed by QID; for whole-dataset checks. */
export async function peopleByIds(ids: string[]): Promise<Map<string, PersonSummary>> {
	return new Map((await getEntities(ids)).map((e) => [e.id, summarisePerson(e)]));
}
