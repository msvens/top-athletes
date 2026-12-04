/**
 * Cross-file consistency checks that a per-file schema can't express. Returns human-readable
 * problems; empty means the dataset is consistent.
 */
import type { Dataset, SportValues } from './schema';

export function crossCheck({ sports, countries, athletes }: Dataset): string[] {
	const problems: string[] = [];

	const sportIds = new Set<string>();
	for (const sport of sports) {
		if (sportIds.has(sport.id)) problems.push(`sports.json: duplicate sport id "${sport.id}"`);
		sportIds.add(sport.id);
		for (const gender of ['m', 'f'] as const) {
			const values = sport.values[gender];
			if (!values) continue;
			for (const [name, v] of Object.entries(values) as [
				keyof SportValues,
				SportValues[keyof SportValues]
			][]) {
				if (v.confidence === 'sourced' && v.sources.length === 0) {
					problems.push(
						`sports.json: ${sport.id}.${gender}.${name} is "sourced" but has no sources`
					);
				}
			}
		}
	}

	const byId = new Map<string, string>();
	const bySlug = new Map<string, string>();
	for (const { file, athlete: a } of athletes) {
		const where = `athletes/${file}`;
		if (file !== `${a.slug}.json`) problems.push(`${where}: file name should be ${a.slug}.json`);

		const otherId = byId.get(a.id);
		if (otherId) problems.push(`${where}: duplicate Wikidata id ${a.id} (also in ${otherId})`);
		byId.set(a.id, where);

		const otherSlug = bySlug.get(a.slug);
		if (otherSlug) problems.push(`${where}: duplicate slug "${a.slug}" (also in ${otherSlug})`);
		bySlug.set(a.slug, where);

		const sport = sports.find((s) => s.id === a.sport);
		if (!sport) problems.push(`${where}: unknown sport "${a.sport}"`);
		else if (!sport.values[a.gender]) {
			problems.push(`${where}: sport "${a.sport}" has no values for gender "${a.gender}"`);
		}

		for (const code of a.countries) {
			if (!countries[code]) problems.push(`${where}: unknown country code "${code}"`);
		}

		if (a.career.end !== null && a.career.end < a.career.start) {
			problems.push(`${where}: career ends (${a.career.end}) before it starts (${a.career.start})`);
		}
	}

	return problems;
}
