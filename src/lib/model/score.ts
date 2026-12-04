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
	/** Each dimension's share of `total` (values sum to total). */
	contributions: Record<Dimension, number>;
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

	const w = settings.weights;
	const weightSum = w.D + w.P + w.B + w.E + w.C;
	const contributions = {} as Record<Dimension, number>;
	let total = 0;
	for (const dim of Object.keys(values) as Dimension[]) {
		contributions[dim] = weightSum ? (w[dim] * values[dim]) / weightSum : 0;
		total += contributions[dim];
	}
	return { athlete, total, values, contributions };
}

/** Score and sort, best first. Ties keep input order. */
export function rankAthletes<T extends ScoringInput>(
	athletes: T[],
	settings: Settings,
	ctx: ScoringContext
): AthleteScore<T>[] {
	return athletes.map((a) => scoreAthlete(a, settings, ctx)).sort((a, b) => b.total - a.total);
}
