/**
 * Ready-made lenses on the ranking, shown as buttons above the sliders. Each is an ordinary
 * settings object: picking one sets the sliders, which can still be moved from there, and a
 * shared link carries it like any other settings.
 */
import { DEFAULT_SETTINGS, type Settings } from './settings';

export type PresetId = 'default' | 'dominance' | 'peak' | 'depth' | 'stage' | 'icons' | 'fame';

const lens = (
	weights: Settings['weights'],
	peakBalance = DEFAULT_SETTINGS.peakBalance
): Settings => ({
	...DEFAULT_SETTINGS,
	weights,
	peakBalance
});

export const PRESETS: { id: PresetId; settings: Settings }[] = [
	{ id: 'default', settings: DEFAULT_SETTINGS },
	{ id: 'dominance', settings: lens({ D: 100, P: 0, B: 0, E: 0, C: 0 }) },
	{ id: 'peak', settings: lens({ D: 100, P: 0, B: 0, E: 0, C: 0 }, 1) },
	// The default weights with field depth on: greatness against the deepest competition.
	{ id: 'depth', settings: { ...DEFAULT_SETTINGS, fieldDepth: 1 } },
	{ id: 'stage', settings: lens({ D: 40, P: 30, B: 30, E: 0, C: 0 }) },
	{ id: 'icons', settings: lens({ D: 40, P: 15, B: 15, E: 0, C: 50 }) },
	{ id: 'fame', settings: lens({ D: 40, P: 10, B: 10, E: 40, C: 40 }) }
];

/** The preset these settings match exactly, if any. */
export function matchingPreset(s: Settings): PresetId | null {
	const key = JSON.stringify(s);
	return PRESETS.find((p) => JSON.stringify(p.settings) === key)?.id ?? null;
}
