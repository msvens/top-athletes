/**
 * The countries section: one row per country that has athletes, and the slug used in
 * `/countries/<slug>`. An athlete counts for every country they competed for, the same rule as
 * the country filter.
 */
import type { Countries, Localized } from '$lib/model/schema';
import { slugify } from '$lib/model/slug';
import type { RankingAthlete } from './types';

/** The URL slug: the English name, so it reads well and is the same in both languages. */
export function countrySlug(code: string, countries: Countries): string {
	return slugify(countries[code]?.en ?? code);
}

/** The IOC code for a slug, among the countries the athletes competed for. */
export function countryBySlug(
	slug: string,
	athletes: RankingAthlete[],
	countries: Countries
): string | null {
	const codes = new Set(athletes.flatMap((a) => a.countries));
	return [...codes].find((code) => countrySlug(code, countries) === slug) ?? null;
}

export interface CountryRow {
	code: string;
	slug: string;
	name: Localized;
	athletes: number;
	men: number;
	women: number;
	/** The country's highest-ranked athlete. */
	best: { slug: string; name: string; rank: number };
}

/** Countries with athletes, ordered by their best athlete's rank. */
export function countryTable(
	athletes: RankingAthlete[],
	countries: Countries,
	rank: Record<string, number>
): CountryRow[] {
	const rows: Record<string, CountryRow> = {};
	for (const a of athletes) {
		const r = rank[a.slug] ?? Infinity;
		for (const code of a.countries) {
			const row = (rows[code] ??= {
				code,
				slug: countrySlug(code, countries),
				name: countries[code] ?? { en: code, sv: code },
				athletes: 0,
				men: 0,
				women: 0,
				best: { slug: a.slug, name: a.name, rank: r }
			});
			row.athletes++;
			if (a.gender === 'm') row.men++;
			else row.women++;
			if (r < row.best.rank) row.best = { slug: a.slug, name: a.name, rank: r };
		}
	}
	return Object.values(rows).sort((x, y) => x.best.rank - y.best.rank);
}
