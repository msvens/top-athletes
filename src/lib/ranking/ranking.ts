import { rankAthletes, type AthleteScore, type ScoringContext } from '$lib/model/score';
import { DEFAULT_SETTINGS, type Settings } from '$lib/model/settings';
import { DEFAULT_FILTERS, type Filters, type RankingAthlete, type SportInfo } from './types';

export interface RankingRow extends AthleteScore<RankingAthlete> {
	/** Rank among the athletes shown (after filters). */
	rank: number;
	/** Rank among all athletes, same settings: the "17" in "1 (17)". */
	overallRank: number;
	/** Places gained (+) or lost (−) compared with the default settings, same filters. */
	change: number;
	/** Shares its rank with another athlete (shown as "T2", as on golf leaderboards). */
	tied: boolean;
}

/** Totals that show the same (one decimal) are a tie: the scores are judgements, not measurements. */
const sameShown = (a: number, b: number) => a.toFixed(1) === b.toFixed(1);

/**
 * Order scored athletes and give them competition ranks (1, T2, T2, 4). Ties are broken by
 * `tieBreak` (the default ranking's total) and then by name, never by input order, and tied
 * athletes share the rank of the first of them.
 */
export function rankWithTies<T extends { athlete: { slug: string; name: string }; total: number }>(
	scored: T[],
	tieBreak: Map<string, number>
): (T & { rank: number; tied: boolean })[] {
	const sorted = [...scored].sort(
		(a, b) =>
			(sameShown(a.total, b.total) ? 0 : b.total - a.total) ||
			(tieBreak.get(b.athlete.slug) ?? 0) - (tieBreak.get(a.athlete.slug) ?? 0) ||
			a.athlete.name.localeCompare(b.athlete.name)
	);
	return sorted.map((s, i) => {
		let first = i;
		while (first > 0 && sameShown(sorted[first - 1].total, s.total)) first--;
		const tied =
			(i > 0 && sameShown(sorted[i - 1].total, s.total)) ||
			(i + 1 < sorted.length && sameShown(sorted[i + 1].total, s.total));
		return { ...s, rank: first + 1, tied };
	});
}

/** Whether a career overlaps the decade starting `decade` (active careers run to `now`). */
export function activeIn(career: RankingAthlete['career'], decade: number, now: number): boolean {
	return career.start <= decade + 9 && (career.end ?? now) >= decade;
}

export function applyFilters(
	athletes: RankingAthlete[],
	filters: Filters,
	sports: Record<string, SportInfo>,
	now: number
): RankingAthlete[] {
	return athletes.filter(
		(a) =>
			(filters.gender === 'all' || a.gender === filters.gender) &&
			(filters.regional || !sports[a.sport]?.regional) &&
			(filters.decade === null || activeIn(a.career, filters.decade, now)) &&
			(filters.country === null || a.countries.includes(filters.country)) &&
			(filters.sport === null || a.sport === filters.sport)
	);
}

export function isFiltered(filters: Filters): boolean {
	return (Object.keys(DEFAULT_FILTERS) as (keyof Filters)[]).some(
		(k) => filters[k] !== DEFAULT_FILTERS[k]
	);
}

/** Rank the filtered athletes, and compare each position with the default ranking. */
export function buildRows(
	athletes: RankingAthlete[],
	settings: Settings,
	filters: Filters,
	sports: Record<string, SportInfo>,
	ctx: ScoringContext
): RankingRow[] {
	const shown = applyFilters(athletes, filters, sports, ctx.currentYear);
	// The default ranking breaks ties under custom settings; its own ties fall back to the name.
	const defaultTotal = new Map(
		rankAthletes(athletes, DEFAULT_SETTINGS, ctx).map((s) => [s.athlete.slug, s.total])
	);
	const overall = new Map(
		rankWithTies(rankAthletes(athletes, settings, ctx), defaultTotal).map((s) => [
			s.athlete.slug,
			s.rank
		])
	);
	const defaultRank = new Map(
		rankWithTies(rankAthletes(shown, DEFAULT_SETTINGS, ctx), defaultTotal).map((s) => [
			s.athlete.slug,
			s.rank
		])
	);
	return rankWithTies(rankAthletes(shown, settings, ctx), defaultTotal).map((s) => ({
		...s,
		overallRank: overall.get(s.athlete.slug) ?? s.rank,
		change: (defaultRank.get(s.athlete.slug) ?? s.rank) - s.rank
	}));
}

/**
 * Every athlete's rank at the given settings (ties shared, broken by the Balanced ranking), for
 * pages that list athletes outside the ranking table: sports, countries, decades.
 */
export function ranksAt(
	athletes: RankingAthlete[],
	settings: Settings,
	ctx: ScoringContext,
	defaultTotal: Record<string, number>
): Record<string, number> {
	const tieBreak = new Map(Object.entries(defaultTotal));
	return Object.fromEntries(
		rankWithTies(rankAthletes(athletes, settings, ctx), tieBreak).map((r) => [
			r.athlete.slug,
			r.rank
		])
	);
}
