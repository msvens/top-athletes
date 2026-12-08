import { describe, expect, it } from 'vitest';
import { parseSettings } from '$lib/stores/settings.svelte';
import { DEFAULT_SETTINGS } from './settings';
import { matchingPreset, PRESETS } from './presets';

describe('presets', () => {
	it('are valid settings that survive storage unchanged, and all different', () => {
		for (const p of PRESETS) expect(parseSettings(JSON.stringify(p.settings))).toEqual(p.settings);
		const keys = new Set(PRESETS.map((p) => JSON.stringify(p.settings)));
		expect(keys.size).toBe(PRESETS.length);
	});

	it('recognises the preset that matches the current settings', () => {
		expect(matchingPreset(DEFAULT_SETTINGS)).toBe('default');
		expect(matchingPreset(PRESETS.find((p) => p.id === 'icons')!.settings)).toBe('icons');
		expect(matchingPreset({ ...DEFAULT_SETTINGS, peakBalance: 0.5 })).toBeNull();
	});
});
