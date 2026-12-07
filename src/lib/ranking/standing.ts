/**
 * Where one athlete stands under a given set of settings: their rank and score, the sport's
 * effective values (money era-adjusted for their career) and the multiplier those values give.
 * This is what the athlete page computes instead of writing it down: it depends on the levers.
 */
import type { Dataset } from '$lib/data/dataset';
import { rankAthletes, sportFactor, type Dimension } from '$lib/model/score';
import type { Settings } from '$lib/model/settings';

export interface Standing {
	rank: number;
	total: number;
	defaultRank: number;
	/** Effective 0–100 values for this athlete (money era-adjusted). */
	values: Record<Dimension, number>;
	/** What the sport multiplies the athlete's score by, at these settings. */
	factor: number;
}

export function athleteStanding(data: Dataset, slug: string, settings: Settings): Standing | null {
	const ranked = rankAthletes(data.athletes, settings, data.ctx);
	const index = ranked.findIndex((r) => r.athlete.slug === slug);
	if (index < 0) return null;
	const { total, values } = ranked[index];
	return {
		rank: index + 1,
		total,
		defaultRank: data.defaultRank[slug] ?? 0,
		values,
		factor: sportFactor(values, settings.weights)
	};
}
