import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from '$lib/model/settings';
import type { PresetId } from '$lib/model/presets';
import { guidance, type GuidanceInput } from './guidance';

// The athlete is #100 at the visitor's settings, and by default no preset lifts them; each test
// sets the preset ranks it is about.
const ranks: Record<PresetId, number> = {
	default: 100,
	dominance: 100,
	peak: 100,
	depth: 100,
	stage: 100,
	icons: 100,
	fame: 100
};

function input(over: {
	peak?: number;
	longevity?: number;
	depth?: number;
	impact?: number;
	D?: number;
	E?: number;
	factor?: number;
	career?: { start: number; end: number | null };
	active?: PresetId | null;
	ranks?: Partial<Record<PresetId, number>>;
}): GuidanceInput {
	const score = (value: number) => ({ value, rationale: { en: 'x' } });
	return {
		athlete: {
			scores: {
				peak: score(over.peak ?? 85),
				longevity: score(over.longevity ?? 80),
				fieldDepth: score(over.depth ?? 95),
				culturalImpact: score(over.impact ?? 50)
			},
			career: over.career ?? { start: 2000, end: 2015 }
		},
		standing: {
			rank: over.ranks?.default ?? 100,
			total: 50,
			defaultRank: 100,
			values: { D: over.D ?? 84, P: 60, B: 60, E: over.E ?? 30, C: over.impact ?? 50 },
			factor: over.factor ?? 0.9
		},
		settings: DEFAULT_SETTINGS,
		ranks: { ...ranks, ...over.ranks },
		activePreset: over.active ?? 'default',
		currentYear: 2026
	};
}

const kinds = (i: GuidanceInput) => guidance(i).map((n) => n.kind);

describe('guidance', () => {
	it('says nothing for an unremarkable athlete', () => {
		expect(guidance(input({}))).toEqual([]);
	});

	it('explains dominance held down by a small sport, pointing to Pure dominance', () => {
		const [note] = guidance(input({ D: 97, factor: 0.62, ranks: { dominance: 8 } }));
		expect(note).toEqual({
			kind: 'smallSport',
			preset: 'dominance',
			rank: 8,
			best: true,
			params: { factor: '0.62' }
		});
	});

	it('notes a short career, an icon and a rich sport while their levers are off', () => {
		const short = guidance(
			input({ peak: 89, longevity: 55, career: { start: 1933, end: 1936 }, ranks: { peak: 40 } })
		);
		expect(short[0]).toMatchObject({ kind: 'shortCareer', preset: 'peak', params: { years: 3 } });
		expect(kinds(input({ impact: 98, D: 80, ranks: { icons: 17 } }))).toEqual(['icon']);
		expect(kinds(input({ E: 95, ranks: { fame: 30 } }))).toEqual(['richSport']);
	});

	it('leads with the preset that ranks the athlete highest, even when no note explains it', () => {
		// Sörenstam: #196, Pure dominance #128 (small sport), Peak performers #99.
		const notes = guidance(
			input({ D: 95, factor: 0.67, ranks: { default: 196, dominance: 128, peak: 99 } })
		);
		expect(notes.map((n) => [n.kind, n.preset, n.rank, n.best])).toEqual([
			['bestPreset', 'peak', 99, true],
			['smallSport', 'dominance', 128, false]
		]);
	});

	it('orders the notes by how much their preset lifts the athlete', () => {
		const many = input({
			D: 97,
			factor: 0.6,
			peak: 95,
			longevity: 50,
			impact: 99,
			E: 95,
			ranks: { dominance: 30, peak: 40, icons: 8, fame: 20 }
		});
		// Icons (#8) lifts most but no note explains it here (impact is close to dominance), so it
		// leads as the best preset; then rich sport (#20) before small sport (#30).
		expect(kinds(many)).toEqual(['bestPreset', 'richSport', 'smallSport']);
	});

	it('only points to a preset that ranks the athlete higher', () => {
		// Messi: his sport pays well, but with money on he is #3 instead of #1.
		expect(kinds(input({ E: 95, ranks: { default: 1, fame: 3 } }))).toEqual([]);
		// A preset that would rank them lower is never offered as an explanation.
		expect(kinds(input({ D: 97, factor: 0.62, ranks: { dominance: 180 } }))).toEqual([]);
		expect(kinds(input({ peak: 89, longevity: 55, ranks: { peak: 140 } }))).toEqual([]);
	});

	it('skips the preset the visitor is on, and keeps at most three notes', () => {
		expect(kinds(input({ peak: 94, longevity: 55, active: 'peak', ranks: { peak: 40 } }))).toEqual(
			[]
		);
		const many = input({
			D: 97,
			factor: 0.6,
			peak: 95,
			longevity: 50,
			impact: 99,
			E: 95,
			ranks: { dominance: 8, peak: 40, icons: 17, fame: 30 }
		});
		expect(guidance(many)).toHaveLength(3);
	});
});
