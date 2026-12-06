/**
 * Pure parsing of Wikidata API responses into the facts the research pipeline needs.
 * Kept separate from the HTTP code so it can be tested against fixture JSON.
 */
import { slugify } from '../../src/lib/model/slug';

/** The subset of a `wbgetentities` entity we read. */
export interface WikidataEntity {
	id: string;
	labels?: Record<string, { value: string }>;
	descriptions?: Record<string, { value: string }>;
	aliases?: Record<string, { value: string }[]>;
	claims?: Record<string, { mainsnak: { datavalue?: { value: unknown } } }[]>;
	sitelinks?: Record<string, { title: string }>;
}

export interface PersonSummary {
	id: string;
	label: string | null;
	description: string | null;
	aliases: string[];
	isHuman: boolean;
	gender: 'm' | 'f' | null;
	born: number | null;
	died: number | null;
	/** QIDs of countries of citizenship (P27); resolve to IOC codes with `countryCodes`. */
	citizenship: string[];
	/** QIDs of sports (P641). */
	sports: string[];
	wikipedia: { en: string | null; sv: string | null };
	/** Commons file name of the Wikidata image (P18), if any. */
	image: string | null;
	suggestedSlug: string | null;
}

const HUMAN = 'Q5';
const MALE = 'Q6581097';
const FEMALE = 'Q6581072';

function values(entity: WikidataEntity, property: string): unknown[] {
	return (entity.claims?.[property] ?? [])
		.map((c) => c.mainsnak.datavalue?.value)
		.filter((v) => v !== undefined);
}

function itemIds(entity: WikidataEntity, property: string): string[] {
	return values(entity, property)
		.map((v) => (v as { id?: string }).id)
		.filter((id): id is string => typeof id === 'string');
}

/** Year from a Wikidata time value like "+1987-06-24T00:00:00Z" (or "-0776-…"). */
export function yearOf(value: unknown): number | null {
	const time = (value as { time?: string } | undefined)?.time;
	const match = time?.match(/^([+-])(\d+)-/);
	if (!match) return null;
	const year = Number(match[2]);
	return match[1] === '-' ? -year : year;
}

export function summarisePerson(entity: WikidataEntity): PersonSummary {
	const label = entity.labels?.en?.value ?? entity.labels?.mul?.value ?? null;
	const sex = itemIds(entity, 'P21')[0];
	const image = values(entity, 'P18')[0];
	return {
		id: entity.id,
		label,
		description: entity.descriptions?.en?.value ?? null,
		aliases: [...(entity.aliases?.en ?? []), ...(entity.aliases?.mul ?? [])].map((a) => a.value),
		isHuman: itemIds(entity, 'P31').includes(HUMAN),
		gender: sex === MALE ? 'm' : sex === FEMALE ? 'f' : null,
		born: yearOf(values(entity, 'P569')[0]),
		died: yearOf(values(entity, 'P570')[0]),
		citizenship: itemIds(entity, 'P27'),
		sports: itemIds(entity, 'P641'),
		wikipedia: {
			en: entity.sitelinks?.enwiki?.title ?? null,
			sv: entity.sitelinks?.svwiki?.title ?? null
		},
		image: typeof image === 'string' ? image : null,
		suggestedSlug: label ? slugify(label) : null
	};
}

/** IOC country code (P984) and English label of each country entity. */
export function countryCodes(
	entities: WikidataEntity[]
): Record<string, { label: string | null; ioc: string | null }> {
	return Object.fromEntries(
		entities.map((e) => {
			const ioc = values(e, 'P984').find((v) => typeof v === 'string' && /^[A-Z]{3}$/.test(v));
			const label = e.labels?.en?.value ?? e.labels?.mul?.value ?? null;
			return [e.id, { label, ioc: (ioc as string) ?? null }];
		})
	);
}

/**
 * Whether a data-file name plausibly refers to the Wikidata person: compares slugs of the
 * name against the label and aliases, allowing the name to omit middle names.
 */
export function nameMatches(
	name: string,
	person: Pick<PersonSummary, 'label' | 'aliases'> & { wikipedia?: { en: string | null } }
): boolean {
	const target = slugify(name);
	// The English Wikipedia title counts too: it is patrolled far more closely than Wikidata
	// labels, which do get vandalised ("Niki pls" for Niki Lauda).
	const title = person.wikipedia?.en?.replace(/_/g, ' ').replace(/\s*\([^)]*\)$/, '');
	const candidates = [person.label, ...person.aliases, title]
		.filter((s): s is string => !!s)
		.map(slugify);
	if (candidates.includes(target)) return true;
	const words = new Set(target.split('-'));
	return candidates.some((c) => {
		const parts = c.split('-');
		return parts.every((p) => words.has(p)) || [...words].every((w) => parts.includes(w));
	});
}
