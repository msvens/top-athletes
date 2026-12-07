import { describe, expect, it } from 'vitest';
import { athlete, sport, sportValues } from '$lib/model/fixtures';
import { prepareDataset } from './dataset';
import { rankingData } from './export';

describe('prepareDataset', () => {
	it('ranks the athletes at the default settings, keeping rank and score by slug', () => {
		const tennis = sport('tennis', sportValues(1e7, 150, 1e6));
		const ranking = rankingData(
			[
				athlete('good', { sport: 'tennis', peak: 80 }),
				athlete('best', { sport: 'tennis', peak: 98 })
			],
			[tennis],
			{}
		);
		const data = prepareDataset(ranking, [tennis], 2026);
		expect(data.defaultRank).toEqual({ best: 1, good: 2 });
		expect(data.defaultTotal.best).toBeGreaterThan(data.defaultTotal.good);
		expect(data.ctx.currentYear).toBe(2026);
	});
});
