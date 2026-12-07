import { describe, expect, it } from 'vitest';
import { athlete, sport, sportValues } from '$lib/model/fixtures';
import { credits, rankingData } from './export';

describe('rankingData', () => {
	it('ships only what the ranking needs: no texts, sources or rationales', () => {
		const a = athlete('anna', { sport: 'tennis' });
		const data = rankingData([a], [sport('tennis', sportValues(1e6, 100, 1e5))], {});
		const slim = data.athletes[0];
		expect(slim).toMatchObject({ slug: 'anna', sport: 'tennis', photo: false });
		expect(slim.scores.peak).toEqual({ value: a.scores.peak.value });
		expect(Object.keys(slim)).not.toContain('summary');
		expect(Object.keys(slim)).not.toContain('achievements');
		expect(data.sports.tennis).toEqual(expect.objectContaining({ id: 'tennis', regional: false }));
		expect(Object.keys(data.sports.tennis)).not.toContain('values');
	});
});

describe('credits', () => {
	it('lists only athletes with a photo, by name', () => {
		const image = {
			file: 'x.jpg',
			page: 'https://commons.wikimedia.org/wiki/File:x.jpg',
			author: 'A',
			authorUrl: null,
			license: 'CC BY 4.0',
			licenseUrl: null,
			rendered: 'x.jpg|auto'
		};
		const list = credits([
			athlete('zed', { name: 'Zed', image }),
			athlete('none'),
			athlete('amy', { name: 'Amy', image })
		]);
		expect(list.map((c) => c.slug)).toEqual(['amy', 'zed']);
	});
});
