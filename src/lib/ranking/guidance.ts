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

export type GuidanceKind = 'bestPreset' | 'smallSport' | 'shortCareer' | 'icon' | 'richSport';

export interface Note {
	kind: GuidanceKind;
	/** The preset that shows the effect, and the athlete's rank under it. */
	preset: PresetId;
	rank: number;
	/** The preset ranks the athlete highest of all presets ("ranks them highest"). */
	best: boolean;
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
 * A note is shown only when its preset ranks the athlete clearly higher: at least 10 places and
 * 30% of their current rank. Every note points to a setting that would lift the athlete, never to
 * one that would lower them, and a trait that barely changes the rank (Messi's sport pays well,
 * but money on or off he is near the top) explains nothing.
 */
function lifts(rank: number, presetRank: number): boolean {
	const gain = rank - presetRank;
	return gain >= 10 && gain >= 0.3 * rank;
}

export function guidance(input: GuidanceInput): Note[] {
	const { athlete: a, standing: s, settings, ranks, activePreset, currentYear } = input;
	const s_ = a.scores;
	const dominance = s.values.D;
	const notes: Note[] = [];
	// The preset that ranks the athlete highest (ties: the first in PRESETS), if it lifts them.
	const candidates = PRESETS.map((p) => p.id).filter((id) => id !== activePreset);
	const top = candidates.reduce((x, y) => (ranks[y] < ranks[x] ? y : x), candidates[0]);
	const best = top && lifts(s.rank, ranks[top]) ? top : null;
	const add = (kind: GuidanceKind, preset: PresetId, params: Note['params'] = {}) => {
		if (activePreset !== preset && lifts(s.rank, ranks[preset]))
			notes.push({ kind, preset, rank: ranks[preset], best: preset === best, params });
	};
	const factor = s.factor.toFixed(2);
	const years = (a.career.end ?? currentYear) - a.career.start;

	if (dominance >= 90 && s.factor <= 0.8) add('smallSport', 'dominance', { factor });
	if (s_.peak.value >= 88 && s_.longevity.value <= 65) add('shortCareer', 'peak', { years });
	if (
		s_.culturalImpact.value >= 90 &&
		settings.weights.C === 0 &&
		s_.culturalImpact.value - dominance >= 8
	)
		add('icon', 'icons');
	if (s.values.E >= 80 && settings.weights.E === 0) add('richSport', 'fame');

	// Biggest lift first; when no note explains the best preset, say which it is, as a fact.
	notes.sort((x, y) => x.rank - y.rank);
	if (best && !notes.some((n) => n.preset === best))
		notes.unshift({ kind: 'bestPreset', preset: best, rank: ranks[best], best: true, params: {} });
	return notes.slice(0, MAX_NOTES);
}
