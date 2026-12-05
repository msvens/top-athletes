import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from '$lib/model/settings';
import { DEFAULT_FILTERS } from './types';
import { decodeState, encodeState } from './urlState';

describe('urlState', () => {
	it('writes nothing for the defaults, so the default ranking has a clean URL', () => {
		expect(encodeState(DEFAULT_SETTINGS, DEFAULT_FILTERS).toString()).toBe('');
	});

	it('round-trips changed settings and filters', () => {
		const settings = {
			...DEFAULT_SETTINGS,
			weights: { ...DEFAULT_SETTINGS.weights, E: 40, C: 30 },
			peakBalance: 0.9,
			fieldDepth: 1
		};
		const filters = {
			gender: 'f' as const,
			regional: false,
			decade: 1990,
			country: 'SWE',
			sport: 'cross-country-skiing'
		};
		const params = encodeState(settings, filters);
		expect(params.toString()).toBe(
			'e=40&c=30&pk=90&fd=100&g=f&reg=0&dec=1990&cty=SWE&sp=cross-country-skiing'
		);
		expect(decodeState(params)).toEqual({ settings, filters });
	});

	it('ignores garbage and out-of-range values', () => {
		const { settings, filters } = decodeState(
			new URLSearchParams('d=abc&e=150&g=x&reg=maybe&pk=-5&dec=1995&cty=swe&sp=<x>')
		);
		expect(settings).toEqual(DEFAULT_SETTINGS);
		expect(filters).toEqual(DEFAULT_FILTERS);
	});
});
