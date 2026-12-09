/**
 * What the sport pages show, computed in the browser from the dataset: each sport × gender's
 * 0–100 scores, its multiplier at the visitor's settings, and its athletes in ranking order at
 * those settings.
 */
import type { Gender, Sport, SportValues } from '$lib/model/schema';
import { sportFactor, sportKey, type ScoringContext } from '$lib/model/score';
import { DEFAULT_SETTINGS, type Settings } from '$lib/model/settings';
import type { SportScores } from '$lib/model/sportScores';
import type { RankingAthlete } from './types';

const GENDERS = ['m', 'f'] as const;

/** A sport × gender's scores and its multiplier at the given weights (default: Balanced). */
export function sportRow(
	ctx: ScoringContext,
	sportId: string,
	gender: Gender,
	weights: Settings['weights'] = DEFAULT_SETTINGS.weights
) {
	const scores: SportScores | undefined = ctx.sportScores[sportKey(sportId, gender)];
	return scores ? { scores, factor: sportFactor(scores, weights) } : null;
}

/** The sports index: one row per sport × gender, biggest multiplier first. */
export function sportsTable(
	sports: Sport[],
	athletes: RankingAthlete[],
	ctx: ScoringContext,
	weights: Settings['weights'] = DEFAULT_SETTINGS.weights
) {
	return sports
		.flatMap((s) =>
			GENDERS.flatMap((gender) => {
				const values = s.values[gender];
				const row = sportRow(ctx, s.id, gender, weights);
				if (!values || !row) return [];
				return [
					{
						id: s.id,
						name: s.name,
						gender,
						...row,
						athletes: athletes.filter((a) => a.sport === s.id && a.gender === gender).length,
						estimates: Object.values(values).filter((v) => v.confidence === 'estimate').length
					}
				];
			})
		)
		.sort((a, b) => b.factor - a.factor);
}

export interface SportGender {
	gender: Gender;
	values: SportValues;
	scores: SportScores;
	factor: number;
	athletes: (RankingAthlete & { rank: number })[];
}

/** One sport's page: per gender, its values, scores, multiplier and athletes by `rank`. */
export function sportDetail(
	sport: Sport,
	athletes: RankingAthlete[],
	rank: Record<string, number>,
	ctx: ScoringContext,
	weights: Settings['weights'] = DEFAULT_SETTINGS.weights
): SportGender[] {
	return GENDERS.flatMap((gender) => {
		const values = sport.values[gender];
		const row = sportRow(ctx, sport.id, gender, weights);
		if (!values || !row) return [];
		const own = athletes
			.filter((a) => a.sport === sport.id && a.gender === gender)
			.map((a) => ({ ...a, rank: rank[a.slug] ?? 0 }))
			.sort((a, b) => a.rank - b.rank);
		return [{ gender, values, ...row, athletes: own }];
	});
}
