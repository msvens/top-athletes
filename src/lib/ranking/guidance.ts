/**
 * "Why this rank", generated: short notes on an athlete's page explaining what lifts or holds
 * their rank, computed from their numbers and the visitor's settings (written texts are
 * lever-neutral by rule). Each note points to the preset that shows the effect.
 */
import type { Dataset } from '$lib/data/dataset';
import type { Athlete } from '$lib/model/schema';
import { rankAthletes } from '$lib/model/score';
import type { Settings } from '$lib/model/settings';
import { PRESETS, type PresetId } from '$lib/model/presets';
import { rankWithTies } from './ranking';
import type { Standing } from './standing';

/** The athlete's rank under every preset. */
export function presetRanks(data: Dataset, slug: string): Record<PresetId, number> {
	const tieBreak = new Map(Object.entries(data.defaultTotal));
	const out = {} as Record<PresetId, number>;
	for (const p of PRESETS) {
		const ranked = rankWithTies(rankAthletes(data.athletes, p.settings, data.ctx), tieBreak);
		out[p.id] = ranked.find((r) => r.athlete.slug === slug)?.rank ?? 0;
	}
	return out;
}

export type GuidanceKind =
	'smallSport' | 'bigSport' | 'shortCareer' | 'longCareer' | 'icon' | 'thinField' | 'richSport';

export interface Note {
	kind: GuidanceKind;
	/** The preset that shows the effect, and the athlete's rank under it. */
	preset: PresetId;
	rank: number;
	/** Values the text needs: the multiplier, years at the elite level, the decade. */
	params: Record<string, string | number>;
}

export interface GuidanceInput {
	athlete: Pick<Athlete, 'scores' | 'career'>;
	standing: Standing;
	settings: Settings;
	ranks: Record<PresetId, number>;
	/** The preset the visitor's settings match, if any. */
	activePreset: PresetId | null;
	currentYear: number;
}

const MAX_NOTES = 3;

/**
 * Whether each note says the preset would lift the athlete ('up') or lower them ('down'). A note
 * is shown only when the preset really moves them that way: a trait that doesn't change the rank
 * (Messi's sport pays well, but money on or off he is near the top) explains nothing.
 */
const DIRECTION: Record<GuidanceKind, 'up' | 'down'> = {
	smallSport: 'up',
	bigSport: 'down',
	shortCareer: 'up',
	longCareer: 'down',
	icon: 'up',
	thinField: 'down',
	richSport: 'up'
};

/** A clear move: at least 10 places and 30% of the current rank. */
function moves(direction: 'up' | 'down', rank: number, presetRank: number): boolean {
	const gain = direction === 'up' ? rank - presetRank : presetRank - rank;
	return gain >= 10 && gain >= 0.3 * rank;
}

export function guidance(input: GuidanceInput): Note[] {
	const { athlete: a, standing: s, settings, ranks, activePreset, currentYear } = input;
	const s_ = a.scores;
	const dominance = s.values.D;
	const notes: Note[] = [];
	const add = (kind: GuidanceKind, preset: PresetId, params: Note['params'] = {}) => {
		if (activePreset !== preset && moves(DIRECTION[kind], s.rank, ranks[preset]))
			notes.push({ kind, preset, rank: ranks[preset], params });
	};
	const factor = s.factor.toFixed(2);
	const years = (a.career.end ?? currentYear) - a.career.start;

	if (dominance >= 90 && s.factor <= 0.8) add('smallSport', 'dominance', { factor });
	if (dominance < 88 && s.factor >= 0.97) add('bigSport', 'dominance', { factor });
	if (s_.peak.value >= 88 && s_.longevity.value <= 65) add('shortCareer', 'peak', { years });
	if (s_.longevity.value >= 95 && s_.peak.value <= 92) add('longCareer', 'peak');
	if (
		s_.culturalImpact.value >= 90 &&
		settings.weights.C === 0 &&
		s_.culturalImpact.value - dominance >= 8
	)
		add('icon', 'icons');
	if (s_.fieldDepth.value <= 60 && settings.fieldDepth === 0)
		add('thinField', 'depth', { decade: Math.floor(a.career.start / 10) * 10 });
	if (s.values.E >= 80 && settings.weights.E === 0) add('richSport', 'fame');

	return notes.slice(0, MAX_NOTES);
}
