import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from '$lib/model/settings';
import type { PresetId } from '$lib/model/presets';
import { guidance, type GuidanceInput } from './guidance';

// The athlete is #100 at the visitor's settings; each preset moves them clearly, in the
// direction its note claims (up: dominance, peak, icons, fame; down: depth).
const ranks: Record<PresetId, number> = {
	default: 100,
	dominance: 8,
	peak: 40,
	depth: 150,
	stage: 120,
	icons: 17,
	fame: 30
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
		const [note] = guidance(input({ D: 97, factor: 0.62 }));
		expect(note).toEqual({
			kind: 'smallSport',
			preset: 'dominance',
			rank: 8,
			params: { factor: '0.62' }
		});
	});

	it('notes a short career, an icon and a rich sport while their levers are off', () => {
		const short = guidance(input({ peak: 89, longevity: 55, career: { start: 1933, end: 1936 } }));
		expect(short[0]).toMatchObject({ kind: 'shortCareer', preset: 'peak', params: { years: 3 } });
		expect(kinds(input({ impact: 98, D: 80 }))).toContain('icon');
		expect(kinds(input({ E: 95 }))).toEqual(['richSport']);
	});

	it('only points to a preset that ranks the athlete higher', () => {
		// Messi: his sport pays well, but with money on he is #3 instead of #1.
		expect(kinds(input({ E: 95, ranks: { default: 1, fame: 3 } }))).toEqual([]);
		// A preset that would rank them lower is never offered as an explanation.
		expect(kinds(input({ D: 97, factor: 0.62, ranks: { dominance: 180 } }))).toEqual([]);
		expect(kinds(input({ peak: 89, longevity: 55, ranks: { peak: 140 } }))).toEqual([]);
	});

	it('skips the note for the preset the visitor is on, and keeps at most three notes', () => {
		expect(kinds(input({ peak: 94, longevity: 55, active: 'peak' }))).toEqual([]);
		const many = input({ D: 97, factor: 0.6, peak: 95, longevity: 50, impact: 99, E: 95 });
		expect(guidance(many)).toHaveLength(3);
	});
});
