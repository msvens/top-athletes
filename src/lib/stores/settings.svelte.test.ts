import { beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from '$lib/model/settings';
import { initSettings, parseSettings, persistSettings, settings } from './settings.svelte';

describe('settings store', () => {
	beforeEach(() => {
		localStorage.clear();
		settings.reset();
	});

	it('stores nothing while the settings are the defaults', () => {
		persistSettings();
		expect(localStorage.getItem('settings')).toBeNull();
		expect(settings.isDefault).toBe(true);
	});

	it('stores a change, restores it, and clears it on reset', () => {
		settings.current.weights.C = 30;
		persistSettings();
		expect(JSON.parse(localStorage.getItem('settings')!).weights.C).toBe(30);

		settings.reset();
		initSettings();
		expect(settings.current.weights.C).toBe(30);
		expect(settings.isDefault).toBe(false);

		settings.reset();
		persistSettings();
		expect(localStorage.getItem('settings')).toBeNull();
	});
});

describe('parseSettings', () => {
	it('falls back to the defaults for missing, broken or out-of-range values', () => {
		expect(parseSettings(null)).toEqual(DEFAULT_SETTINGS);
		expect(parseSettings('{not json')).toEqual(DEFAULT_SETTINGS);
		const parsed = parseSettings(
			JSON.stringify({ weights: { D: 150, P: 'x', E: 40 }, peakBalance: 2, fieldDepth: 0.5 })
		);
		expect(parsed.weights).toEqual({ ...DEFAULT_SETTINGS.weights, E: 40 });
		expect(parsed.peakBalance).toBe(DEFAULT_SETTINGS.peakBalance);
		expect(parsed.fieldDepth).toBe(1); // a switch now: older partial values snap
	});
});
