import { describe, expect, it } from 'vitest';
import { prepareDataset } from '$lib/data/dataset';
import { rankingData } from '$lib/data/export';
import { athlete, sport, sportValues } from '$lib/model/fixtures';
import { DEFAULT_SETTINGS } from '$lib/model/settings';
import { athleteStanding } from './standing';

const rich = sport('rich', sportValues(1e6, 50, 2e7));
const big = sport('big', sportValues(2.5e8, 200, 2e4));
const data = prepareDataset(
	rankingData(
		[athlete('banker', { sport: 'rich', peak: 99 }), athlete('people', { sport: 'big', peak: 95 })],
		[rich, big],
		{}
	),
	[rich, big],
	2026
);

describe('athleteStanding', () => {
	it('matches the default ranking at the default settings', () => {
		const s = athleteStanding(data, 'people', DEFAULT_SETTINGS)!;
		expect(s.rank).toBe(s.defaultRank);
		expect(s.factor).toBeCloseTo(1);
		expect(athleteStanding(data, 'nobody', DEFAULT_SETTINGS)).toBeNull();
	});

	it('follows the settings: switching money on lifts the rich sport', () => {
		const money = { ...DEFAULT_SETTINGS, weights: { ...DEFAULT_SETTINGS.weights, E: 100 } };
		const before = athleteStanding(data, 'banker', DEFAULT_SETTINGS)!;
		const after = athleteStanding(data, 'banker', money)!;
		expect(after.factor).toBeGreaterThan(before.factor);
		expect(after.rank).toBeLessThanOrEqual(before.rank);
		expect(after.values.E).toBeGreaterThan(90);
	});
});
