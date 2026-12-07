/**
 * The decades section: one row per decade with athletes, and the `1990s` slugs. An athlete
 * belongs to every decade their elite years overlap, the same rule as the decade filter.
 */
import { activeIn } from './ranking';
import type { RankingAthlete } from './types';

export const decadeSlug = (decade: number) => `${decade}s`;

/** 1990 for `1990s`; null for anything that isn't a decade. */
export function decadeFromSlug(slug: string): number | null {
	const m = /^(\d{3}0)s$/.exec(slug);
	return m ? Number(m[1]) : null;
}

export interface DecadeRow {
	decade: number;
	slug: string;
	athletes: number;
	men: number;
	women: number;
	best: { slug: string; name: string; rank: number };
}

/** Decades with athletes, newest first. */
export function decadeTable(
	athletes: RankingAthlete[],
	rank: Record<string, number>,
	currentYear: number
): DecadeRow[] {
	const first = Math.floor(Math.min(...athletes.map((a) => a.career.start)) / 10) * 10;
	const rows: DecadeRow[] = [];
	for (let decade = Math.floor(currentYear / 10) * 10; decade >= first; decade -= 10) {
		const active = athletes.filter((a) => activeIn(a.career, decade, currentYear));
		if (active.length === 0) continue;
		const best = active.reduce((x, y) =>
			(rank[y.slug] ?? Infinity) < (rank[x.slug] ?? Infinity) ? y : x
		);
		rows.push({
			decade,
			slug: decadeSlug(decade),
			athletes: active.length,
			men: active.filter((a) => a.gender === 'm').length,
			women: active.filter((a) => a.gender === 'f').length,
			best: { slug: best.slug, name: best.name, rank: rank[best.slug] ?? 0 }
		});
	}
	return rows;
}
