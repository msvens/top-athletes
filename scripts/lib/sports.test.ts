import { describe, expect, it } from 'vitest';
import { sport, sportValues } from '../../src/lib/model/fixtures';
import { mergeReview, mergeSport } from './sports';

const v1 = sportValues(1e6, 100, 1e5);
const v2 = sportValues(2e6, 120, 2e5);

describe('mergeSport', () => {
	it('adds a new sport with only the scored gender', () => {
		const merged = mergeSport([sport('golf', v1)], sport('judo', v2), 'f');
		expect(merged.map((s) => s.id)).toEqual(['golf', 'judo']);
		expect(merged[1].values).toEqual({ f: v2 });
	});

	it('adds a gender to an existing sport without touching its name or other gender', () => {
		const existing = sport('golf', v1, { values: { m: v1 }, name: { en: 'Golf', sv: 'Golf' } });
		const fragment = sport('golf', v2, { name: { en: 'GOLF', sv: 'GOLF' } });
		const [merged] = mergeSport([existing], fragment, 'f');
		expect(merged.name.en).toBe('Golf');
		expect(merged.values).toEqual({ m: v1, f: v2 });
	});

	it('replaces the values of a re-scored gender (estimate → sourced)', () => {
		const [merged] = mergeSport([sport('golf', v1)], sport('golf', v2), 'm');
		expect(merged.values.m).toEqual(v2);
	});
});

describe('mergeReview', () => {
	it('takes a re-sourced nations value but only relabels practitioners and earnings', () => {
		const old = sport('judo', sportValues(1e6, 80, 1e5));
		const reviewed = structuredClone(old);
		const m = reviewed.values.m!;
		m.nations = { ...m.nations, value: 95, confidence: 'sourced' };
		m.practitioners = { ...m.practitioners, value: 9e9, confidence: 'derived' };
		m.earnings = { ...m.earnings, confidence: 'estimate' };
		const [merged] = mergeReview([old], reviewed);
		expect(merged.values.m!.nations).toMatchObject({ value: 95, confidence: 'sourced' });
		expect(merged.values.m!.practitioners).toMatchObject({ value: 1e6, confidence: 'derived' });
		expect(merged.values.m!.earnings.value).toBe(1e5);
	});
});
