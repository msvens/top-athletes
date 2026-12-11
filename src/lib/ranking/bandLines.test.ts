import { describe, expect, it } from 'vitest';
import { bandLineAfter, bandStarts } from './bandLines';

describe('bandStarts', () => {
	it('uses bands of 25 up to rank 100, then 100', () => {
		expect(bandStarts(30)).toEqual([1, 26]);
		expect(bandStarts(250)).toEqual([1, 26, 51, 76, 101, 201]);
	});
});

describe('bandLineAfter', () => {
	const rows = (ranks: number[]) =>
		ranks.map((rank, i) => ({ rank, athlete: { slug: `a${i + 1}` } }));

	it('draws the line once, after the last athlete of a tie that spans the cutoff', () => {
		// Positions 24–28 share rank 24, so the line after position 25 moves to position 28.
		const ranks = Array.from({ length: 40 }, (_, i) => (i >= 23 && i <= 27 ? 24 : i + 1));
		expect([...bandLineAfter(rows(ranks))]).toEqual(['a28']);
	});

	it('puts the line under position 25 when there is no tie there', () => {
		expect([...bandLineAfter(rows(Array.from({ length: 30 }, (_, i) => i + 1)))]).toEqual(['a25']);
	});
});
