/**
 * Coverage of the dataset by sport, gender and era: the input find-athletes uses to pick where
 * to add athletes, and the core of `pnpm data:report`. Pure.
 */
import type { Athlete, Sport } from '../../src/lib/model/schema';

export const ERAS = [
	{ id: 'pre-1950', to: 1949 },
	{ id: '1950-1979', to: 1979 },
	{ id: '1980-1999', to: 1999 },
	{ id: '2000-', to: Infinity }
] as const;

export type EraId = (typeof ERAS)[number]['id'];

/** Era by career midpoint (active careers run to `currentYear`). */
export function eraOf(career: Athlete['career'], currentYear: number): EraId {
	const mid = (career.start + (career.end ?? currentYear)) / 2;
	return ERAS.find((e) => mid <= e.to)!.id;
}

export interface Coverage {
	total: number;
	byGender: Record<'m' | 'f', number>;
	byEra: Record<EraId, number>;
	/** Per sport id: counts per gender. */
	bySport: Record<string, { m: number; f: number }>;
	/** Sports in sports.json with no athletes yet. */
	emptySports: string[];
}

export function coverage(athletes: Athlete[], sports: Sport[], currentYear: number): Coverage {
	const byEra = Object.fromEntries(ERAS.map((e) => [e.id, 0])) as Record<EraId, number>;
	const byGender = { m: 0, f: 0 };
	const bySport: Record<string, { m: number; f: number }> = {};
	for (const a of athletes) {
		byGender[a.gender]++;
		byEra[eraOf(a.career, currentYear)]++;
		(bySport[a.sport] ??= { m: 0, f: 0 })[a.gender]++;
	}
	return {
		total: athletes.length,
		byGender,
		byEra,
		bySport,
		emptySports: sports.map((s) => s.id).filter((id) => !bySport[id])
	};
}

/** Plain-text report, compact enough to pass to a skill as an argument. */
export function coverageText(c: Coverage, target: number): string {
	const pct = (n: number) => (c.total ? Math.round((100 * n) / c.total) : 0);
	const sports = Object.entries(c.bySport)
		.sort((a, b) => b[1].m + b[1].f - (a[1].m + a[1].f))
		.map(([id, n]) => `${id} ${n.m}m/${n.f}f`)
		.join(', ');
	return [
		`Target ${target}; have ${c.total}.`,
		`Gender: ${c.byGender.m} men, ${c.byGender.f} women (${pct(c.byGender.f)}% women).`,
		`Era (career midpoint): ${ERAS.map((e) => `${e.id} ${c.byEra[e.id]}`).join(', ')}.`,
		`Per sport: ${sports || 'none'}.`,
		c.emptySports.length ? `Sports with no athletes yet: ${c.emptySports.join(', ')}.` : ''
	]
		.filter(Boolean)
		.join(' ');
}
