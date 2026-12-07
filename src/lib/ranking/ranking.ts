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
	const overall = new Map(
		rankAthletes(athletes, settings, ctx).map((s, i) => [s.athlete.slug, i + 1])
	);
	const defaultRank = new Map(
		rankAthletes(shown, DEFAULT_SETTINGS, ctx).map((s, i) => [s.athlete.slug, i + 1])
	);
	return rankAthletes(shown, settings, ctx).map((s, i) => ({
		...s,
		rank: i + 1,
		overallRank: overall.get(s.athlete.slug) ?? i + 1,
		change: (defaultRank.get(s.athlete.slug) ?? i + 1) - (i + 1)
	}));
}
