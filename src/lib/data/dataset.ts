/**
 * Turns the fetched files into what the pages use: the scoring context and the default ranking's
 * rank and score per athlete. Pure, so it is tested without fetching.
 */
import type { Sport } from '$lib/model/schema';
import { buildContext, rankAthletes, type ScoringContext } from '$lib/model/score';
import { DEFAULT_SETTINGS } from '$lib/model/settings';
import type { RankingData } from './export';

export interface Dataset extends RankingData {
	sportValues: Sport[];
	ctx: ScoringContext;
	/** Rank in the default ranking, by slug. */
	defaultRank: Record<string, number>;
	/** Score in the default ranking, by slug. */
	defaultTotal: Record<string, number>;
}

export function prepareDataset(
	ranking: RankingData,
	sportValues: Sport[],
	currentYear = new Date().getFullYear()
): Dataset {
	const ctx = buildContext(sportValues, currentYear);
	const ranked = rankAthletes(ranking.athletes, DEFAULT_SETTINGS, ctx);
	return {
		...ranking,
		sportValues,
		ctx,
		defaultRank: Object.fromEntries(ranked.map((r, i) => [r.athlete.slug, i + 1])),
		defaultTotal: Object.fromEntries(ranked.map((r) => [r.athlete.slug, r.total]))
	};
}
