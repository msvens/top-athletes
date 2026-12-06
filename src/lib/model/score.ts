/**
 * The ranking model. Pure functions: given athletes, sports and settings, produce scores.
 * See PLAN.md "Scoring model" for the formulas and why the era correction is a pull toward a
 * baseline rather than a multiplier.
 */
import type { Athlete, Gender, Sport } from './schema';
import { ERA_RAMP, type Settings } from './settings';
import { sportScores, type SportScores } from './sportScores';

export type Dimension = 'D' | 'P' | 'B' | 'E' | 'C';

/** The parts of an athlete the model reads. The app ships only this (plus display fields). */
export type ScoringInput = Pick<Athlete, 'sport' | 'gender' | 'career'> & {
	scores: Record<keyof Athlete['scores'], { value: number }>;
};

export interface AthleteScore<T extends ScoringInput = Athlete> {
	athlete: T;
	total: number;
	/** The effective 0–100 value of each dimension, after era/field-depth adjustments. */
	values: Record<Dimension, number>;
}

const ATHLETE_DIMS = ['D', 'C'] as const;
const SPORT_DIMS = ['P', 'B', 'E'] as const;

/** Weighted mean of `dims`; null when all their weights are 0. */
function weightedMean(
	values: Record<Dimension, number>,
	w: Settings['weights'],
	dims: readonly Dimension[]
): number | null {
	const sum = dims.reduce((a, d) => a + w[d], 0);
	return sum ? dims.reduce((a, d) => a + w[d] * values[d], 0) / sum : null;
}

/**
 * The total: the athlete's own score (D, C) scaled by how far their sport reaches (P, B, E).
 *
 *   athlete = stretch(weighted mean of D, C)
 *   sport   = weighted mean of P, B, E
 *   k       = sport weights / all weights          (the share the sport factors get)
 *   total   = athlete × (1 − k + k × sport/100)
 *
 * Multiplying instead of adding means the sport sets a ceiling rather than handing every
 * athlete in it the same bonus: the best footballer gains from football's reach, but the 30th
 * best can't ride it past the best sprinter. All sport weights at 0 gives pure dominance; all
 * athlete weights at 0 ranks by sport alone.
 */
/** Below this the athlete score counts as 0 (no one in the dataset is near it). */
const STRETCH_FLOOR = 50;
const STRETCH_POWER = 2;

/**
 * Greatness is about outliers: the gap between a 90 and a 97 in dominance is far bigger than
 * between a 70 and a 77. A convex curve on the athlete score makes that gap count, so the
 * sport's reach can't overturn a clear difference in dominance.
 */
export function stretch(score: number): number {
	const x = Math.max(0, (score - STRETCH_FLOOR) / (100 - STRETCH_FLOOR));
	return 100 * x ** STRETCH_POWER;
}

export function combine(values: Record<Dimension, number>, w: Settings['weights']): number {
	const mean = weightedMean(values, w, ATHLETE_DIMS);
	if (mean === null) return weightedMean(values, w, SPORT_DIMS) ?? 0;
	return stretch(mean) * sportFactor(values, w);
}

/**
 * The multiplier a sport applies to its athletes' score: 1 − k + k × sport/100, from 1 − k for a
 * sport with no reach to 1 for the biggest. 1 when every sport weight is 0.
 */
export function sportFactor(
	values: Pick<Record<Dimension, number>, (typeof SPORT_DIMS)[number]>,
	w: Settings['weights']
): number {
	const sport = weightedMean(values as Record<Dimension, number>, w, SPORT_DIMS);
	if (sport === null) return 1;
	const sportWeight = SPORT_DIMS.reduce((a, d) => a + w[d], 0);
	const k = sportWeight / (sportWeight + ATHLETE_DIMS.reduce((a, d) => a + w[d], 0));
	return 1 - k + (k * sport) / 100;
}

export interface ScoringContext {
	/** Sport scores by `sportId:gender` (a plain object so it serialises into page data). */
	sportScores: Record<string, SportScores>;
	/** Median E over all sport × gender rows: what money "would have been" without TV-era gaps. */
	eBaseline: number;
	/** Year used as the end of active careers. */
	currentYear: number;
}

export const sportKey = (sport: string, gender: Gender) => `${sport}:${gender}`;

function median(xs: number[]): number {
	const s = [...xs].sort((a, b) => a - b);
	const mid = Math.floor(s.length / 2);
	return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

export function buildContext(sports: Sport[], currentYear: number): ScoringContext {
	const scores: Record<string, SportScores> = {};
	for (const sport of sports) {
		for (const gender of ['m', 'f'] as const) {
			const values = sport.values[gender];
			if (values) scores[sportKey(sport.id, gender)] = sportScores(values);
		}
	}
	const all = Object.values(scores);
	return {
		sportScores: scores,
		eBaseline: all.length ? median(all.map((s) => s.E)) : 0,
		currentYear
	};
}

/** 0 for careers centred before the ramp, 1 after it: how "modern-money" the career was. */
export function eraModernity(career: Athlete['career'], currentYear: number): number {
	const mid = (career.start + (career.end ?? currentYear)) / 2;
	const h = (mid - ERA_RAMP.from) / (ERA_RAMP.to - ERA_RAMP.from);
	return Math.min(1, Math.max(0, h));
}

export function scoreAthlete<T extends ScoringInput>(
	athlete: T,
	settings: Settings,
	ctx: ScoringContext
): AthleteScore<T> {
	const sport = ctx.sportScores[sportKey(athlete.sport, athlete.gender)];
	if (!sport) throw new Error(`No ${athlete.gender} values for sport ${athlete.sport}`);
	const { peak, longevity, fieldDepth, culturalImpact } = athlete.scores;

	const D = settings.peakBalance * peak.value + (1 - settings.peakBalance) * longevity.value;
	const depth = 1 - settings.fieldDepth * (1 - fieldDepth.value / 100);
	const h = 1 - settings.eraCorrection * (1 - eraModernity(athlete.career, ctx.currentYear));

	const values: Record<Dimension, number> = {
		D,
		P: sport.P * depth,
		B: sport.B * depth,
		E: ctx.eBaseline + h * (sport.E - ctx.eBaseline),
		C: culturalImpact.value
	};

	return { athlete, total: combine(values, settings.weights), values };
}

/** Score and sort, best first. Ties keep input order. */
export function rankAthletes<T extends ScoringInput>(
	athletes: T[],
	settings: Settings,
	ctx: ScoringContext
): AthleteScore<T>[] {
	return athletes.map((a) => scoreAthlete(a, settings, ctx)).sort((a, b) => b.total - a.total);
}
