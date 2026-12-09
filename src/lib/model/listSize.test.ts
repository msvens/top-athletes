import { describe, expect, it } from 'vitest';
import { LIST_SIZE, roundedListSize } from './listSize';

describe('roundedListSize', () => {
	it('rounds down to the hundred, so it never promises more than the list has', () => {
		expect(roundedListSize(500)).toBe(500);
		expect(roundedListSize(503)).toBe(500);
		expect(roundedListSize(599)).toBe(500);
		expect(roundedListSize(600)).toBe(600);
		expect(roundedListSize(1000)).toBe(1000);
	});

	it('never goes below 100', () => {
		expect(roundedListSize(42)).toBe(100);
	});

	it('is the size of the data this build serves', () => {
		expect(LIST_SIZE).toBe(roundedListSize(__ATHLETE_COUNT__));
		expect(LIST_SIZE).toBeGreaterThanOrEqual(100);
	});
});
