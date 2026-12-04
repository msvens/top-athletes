import { describe, expect, it } from 'vitest';
import {
	afterResearch,
	batchResults,
	chunk,
	afterVerify,
	MAX_ATTEMPTS,
	mergeCandidates,
	parseResult,
	refreshItems,
	sportsToScore,
	type QueueItem
} from './pipeline';

const item = (over: Partial<QueueItem> = {}): QueueItem => ({
	name: 'Nadia Comăneci',
	sport: 'gymnastics',
	gender: 'f',
	status: 'queued',
	attempts: 0,
	...over
});

describe('parseResult', () => {
	it('takes the last JSON line with a status, ignoring prose and fences', () => {
		const text =
			'Done. Summary of work…\n```\n{"status":"researched","slug":"nadia-comaneci"}\n```';
		expect(parseResult(text)).toEqual({ status: 'researched', slug: 'nadia-comaneci' });
	});

	it('returns null when there is no result line', () => {
		expect(parseResult('I could not finish.')).toBeNull();
		expect(parseResult(undefined)).toBeNull();
	});
});

describe('mergeCandidates', () => {
	it('skips athletes already queued, in the data or rejected, and duplicates in the batch', () => {
		const queue = [item()];
		const merged = mergeCandidates(
			queue,
			[
				{ name: 'Nadia Comaneci', sport: 'gymnastics', gender: 'f' },
				{ name: 'Lionel Messi', sport: 'football', gender: 'm' },
				{ name: 'Fake Person', sport: 'football', gender: 'm' },
				{ name: 'Larisa Latynina', sport: 'gymnastics', gender: 'f' },
				{ name: 'Larisa  Latynina', sport: 'gymnastics', gender: 'f' }
			],
			new Set(['lionel-messi']),
			[{ name: 'Fake Person', reason: 'no such person', date: '2026-12-04' }]
		);
		expect(merged.map((q) => q.name)).toEqual(['Nadia Comăneci', 'Larisa Latynina']);
		expect(merged[1]).toMatchObject({ status: 'queued', attempts: 0 });
	});
});

describe('afterResearch', () => {
	it('records a researched slug', () => {
		expect(afterResearch(item(), { status: 'researched', slug: 'nadia-comaneci' })).toMatchObject({
			status: 'researched',
			slug: 'nadia-comaneci',
			attempts: 1
		});
	});

	it('blocks on a missing sport, keeping the proposed id and name', () => {
		const next = afterResearch(item({ sport: 'gym' }), {
			status: 'missing-sport',
			sport: 'rhythmic-gymnastics',
			name: 'Rhythmic gymnastics'
		});
		expect(next).toMatchObject({
			status: 'blocked',
			sport: 'rhythmic-gymnastics',
			sportName: 'Rhythmic gymnastics'
		});
	});

	it('drops a failure after MAX_ATTEMPTS instead of digging', () => {
		let i = item();
		for (let n = 0; n < MAX_ATTEMPTS; n++) i = afterResearch(i, null);
		expect(i).toMatchObject({ status: 'failed', reason: 'no result line', attempts: MAX_ATTEMPTS });
	});
});

describe('afterVerify', () => {
	it('rejects a new athlete but never a refreshed one', () => {
		const rejected = { status: 'rejected', reason: 'wrong person' };
		expect(afterVerify(item({ status: 'researched' }), rejected).status).toBe('rejected');
		expect(afterVerify(item({ status: 'researched', refresh: true }), rejected).status).toBe(
			'failed'
		);
		expect(afterVerify(item({ status: 'researched' }), { status: 'verified' }).status).toBe(
			'verified'
		);
	});
});

describe('sportsToScore', () => {
	it('lists each missing sport × gender once, only for pending items', () => {
		const queue = [
			item({ sport: 'judo', gender: 'm' }),
			item({ sport: 'judo', gender: 'm', name: 'Other' }),
			item({ sport: 'judo', gender: 'f', status: 'blocked', sportName: 'Judo' }),
			item({ sport: 'gymnastics' }),
			item({ sport: 'squash', status: 'verified' })
		];
		const has = (sport: string) => sport === 'gymnastics';
		expect(sportsToScore(queue, has)).toEqual([
			{ sport: 'judo', gender: 'm', name: undefined },
			{ sport: 'judo', gender: 'f', name: 'Judo' }
		]);
	});
});

describe('refreshItems', () => {
	const base = { sport: 'football', gender: 'm' as const };
	it('re-queues active athletes researched more than six months ago', () => {
		const items = refreshItems(
			[
				{
					...base,
					slug: 'old-active',
					name: 'Old Active',
					career: { end: null },
					researched: '2026-01-01'
				},
				{ ...base, slug: 'fresh', name: 'Fresh', career: { end: null }, researched: '2026-11-01' },
				{
					...base,
					slug: 'retired',
					name: 'Retired',
					career: { end: 2010 },
					researched: '2020-01-01'
				}
			],
			[],
			new Date('2026-12-04')
		);
		expect(items).toEqual([
			expect.objectContaining({ slug: 'old-active', refresh: true, status: 'queued' })
		]);
	});
});

describe('chunk', () => {
	it('splits into groups of at most n', () => {
		expect(chunk([1, 2, 3, 4, 5, 6, 7], 3)).toEqual([[1, 2, 3], [4, 5, 6], [7]]);
		expect(chunk([], 5)).toEqual([]);
	});
});

describe('batchResults', () => {
	it('keys each entry of a batch result, ignoring malformed ones', () => {
		const result = parseResult(
			'{"status":"batch","results":[{"name":"Carl Lewis","status":"researched","slug":"carl-lewis"},{"name":"X"},{"name":"Fake","status":"rejected","reason":"no"}]}'
		);
		const byName = batchResults(result, (e) => String(e.name));
		expect([...byName.keys()]).toEqual(['Carl Lewis', 'Fake']);
		expect(
			afterResearch(item({ name: 'Carl Lewis' }), byName.get('Carl Lewis') ?? null)
		).toMatchObject({
			status: 'researched',
			slug: 'carl-lewis'
		});
		expect(afterResearch(item({ name: 'X' }), byName.get('X') ?? null).status).toBe('failed');
	});

	it('returns nothing for a run without a batch result', () => {
		expect(batchResults(null, (e) => String(e.name)).size).toBe(0);
	});
});
