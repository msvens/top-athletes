import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from '$lib/model/settings';
import { decodeSettings, encodeSettings } from './shareSettings';

describe('share settings', () => {
	it('writes only what differs from the defaults, and round-trips', () => {
		const s = structuredClone(DEFAULT_SETTINGS);
		s.weights.C = 30;
		s.peakBalance = 0.9;
		const params = encodeSettings(s);
		expect(params.toString()).toBe('c=30&pk=90');
		expect(decodeSettings(params)).toEqual(s);
		expect(encodeSettings(DEFAULT_SETTINGS).toString()).toBe('');
	});

	it('ignores garbage, out-of-range values and unrelated parameters', () => {
		expect(decodeSettings(new URLSearchParams('utm_source=x'))).toBeNull();
		const s = decodeSettings(new URLSearchParams('d=abc&e=150&c=20&pk=-5'))!;
		expect(s.weights).toEqual({ ...DEFAULT_SETTINGS.weights, C: 20 });
		expect(s.peakBalance).toBe(DEFAULT_SETTINGS.peakBalance);
	});
});
