/**
 * The default ranking, computed once at build time for the pages that show an athlete's place
 * in it (athlete and sport pages).
 */
import { buildContext, rankAthletes, sportFactor, sportKey } from '$lib/model/score';
import { DEFAULT_SETTINGS } from '$lib/model/settings';
import type { Gender } from '$lib/model/schema';
import { athletes, sports } from './data';

export const ctx = buildContext(sports, new Date().getFullYear());
export const ranked = rankAthletes(athletes, DEFAULT_SETTINGS, ctx);
export const rankOf = new Map(ranked.map((r, i) => [r.athlete.slug, i + 1]));

/** A sport × gender's 0–100 scores and its multiplier at the default settings. */
export function sportRow(sportId: string, gender: Gender) {
	const scores = ctx.sportScores[sportKey(sportId, gender)];
	return scores ? { scores, factor: sportFactor(scores, DEFAULT_SETTINGS.weights) } : null;
}
