import { rankAthletes, type AthleteScore, type ScoringContext } from '$lib/model/score';
import { DEFAULT_SETTINGS, type Settings } from '$lib/model/settings';
import type { Filters, RankingAthlete, SportInfo } from './types';

export interface RankingRow extends AthleteScore<RankingAthlete> {
	rank: number;
	/** Places gained (+) or lost (−) compared with the default settings, same filters. */
	change: number;
}

export function applyFilters(
	athletes: RankingAthlete[],
	filters: Filters,
	sports: Record<string, SportInfo>
): RankingAthlete[] {
	return athletes.filter(
		(a) =>
			(filters.gender === 'all' || a.gender === filters.gender) &&
			(filters.regional || !sports[a.sport]?.regional)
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
	const shown = applyFilters(athletes, filters, sports);
	const defaultRank = new Map(
		rankAthletes(shown, DEFAULT_SETTINGS, ctx).map((s, i) => [s.athlete.slug, i + 1])
	);
	return rankAthletes(shown, settings, ctx).map((s, i) => ({
		...s,
		rank: i + 1,
		change: (defaultRank.get(s.athlete.slug) ?? i + 1) - (i + 1)
	}));
}
