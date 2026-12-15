import { beforeEach, describe, expect, it, vi } from 'vitest';
import { talkLabel } from '$lib/model/feedback';

vi.mock('$app/env/private', () => ({ ADMIN_GOOGLE_ID: '1001' }));
vi.mock('$lib/server/db/client', () => import('$lib/server/testing/testDb'));

const { createUser, resetDb } = await import('$lib/server/testing/testDb');
const votes = await import('./votes');
const { banUser, deleteAccount } = await import('./users');

const higher = { direction: 'higher' as const, reason: 'Four majors in a row' };
const lower = { direction: 'lower' as const, reason: 'A thin field in her era' };

beforeEach(resetDb);

describe('talkLabel', () => {
	it('needs five votes, and a third on the smaller side to be debated', () => {
		expect(talkLabel({ higher: 4, lower: 0 })).toBeNull();
		expect(talkLabel({ higher: 5, lower: 0 })).toBe('talked-about');
		expect(talkLabel({ higher: 4, lower: 2 })).toBe('debated');
		expect(talkLabel({ higher: 7, lower: 3 })).toBe('talked-about');
	});
});

describe('voteInput', () => {
	it('requires a reason of at least ten characters', () => {
		expect(votes.voteInput.safeParse({ direction: 'higher', reason: ' short ' }).success).toBe(
			false
		);
		expect(votes.voteInput.safeParse(higher).success).toBe(true);
		expect(votes.voteInput.safeParse({ direction: 'up', reason: higher.reason }).success).toBe(
			false
		);
	});
});

describe('votes', () => {
	it('keeps one vote per user and athlete; casting again changes it', async () => {
		const u = await createUser();
		await votes.castVote(u.id, 'serena-williams', higher);
		await votes.castVote(u.id, 'serena-williams', lower);
		expect(await votes.voteOf(u.id, 'serena-williams')).toMatchObject(lower);
		expect(await votes.voteTotals('serena-williams')).toEqual({ higher: 0, lower: 1 });
	});

	it('withdraws', async () => {
		const u = await createUser();
		await votes.castVote(u.id, 'serena-williams', higher);
		await votes.withdrawVote(u.id, 'serena-williams');
		expect(await votes.voteOf(u.id, 'serena-williams')).toBeNull();
	});

	it(`allows ${votes.DAILY_VOTES} votes cast or changed a day`, async () => {
		const u = await createUser();
		const now = new Date('2026-12-15T12:00:00Z');
		for (let i = 0; i < votes.DAILY_VOTES; i++) await votes.castVote(u.id, `a${i}`, higher, now);
		await expect(votes.castVote(u.id, 'one-more', higher, now)).rejects.toThrow(votes.VoteError);
	});

	it('leaves hidden votes and banned users out of totals and public reasons', async () => {
		const [a, b, c] = [await createUser(), await createUser(), await createUser()];
		await votes.castVote(a.id, 'x', higher);
		await votes.castVote(b.id, 'x', lower);
		await votes.castVote(c.id, 'x', lower);
		const [vb] = (await votes.votesFor('x')).filter((v) => v.userId === b.id);
		await votes.setVoteHidden(vb.id, true);
		await banUser(c.id, 'spam');

		expect(await votes.voteTotals('x')).toEqual({ higher: 1, lower: 0 });
		expect((await votes.reasonsFor('x')).map((r) => r.reason)).toEqual([higher.reason]);
		// The admin still sees all three.
		expect(await votes.votesFor('x')).toHaveLength(3);
	});

	it('gives the public reasons no user fields', async () => {
		const u = await createUser({ name: 'Anna', email: 'anna@example.com' });
		await votes.castVote(u.id, 'x', higher);
		const [r] = await votes.reasonsFor('x');
		expect(Object.keys(r).sort()).toEqual(['direction', 'reason', 'updatedAt']);
	});

	it('un-hides a vote when its author changes it', async () => {
		const u = await createUser();
		await votes.castVote(u.id, 'x', higher);
		const [v] = await votes.votesFor('x');
		await votes.setVoteHidden(v.id, true);
		await votes.castVote(u.id, 'x', { direction: 'higher', reason: 'A better argument now' });
		expect(await votes.voteTotals('x')).toEqual({ higher: 1, lower: 0 });
	});

	it('summarises per athlete for the admin', async () => {
		const [a, b] = [await createUser(), await createUser()];
		await votes.castVote(a.id, 'x', higher);
		await votes.castVote(b.id, 'x', lower);
		await votes.castVote(a.id, 'y', higher);
		const summary = await votes.voteSummary();
		expect(summary.find((s) => s.athleteSlug === 'x')).toMatchObject({
			higher: 1,
			lower: 1,
			counted: { higher: 1, lower: 1 }
		});
		await banUser(b.id, null);
		const after = await votes.voteSummary();
		expect(after.find((s) => s.athleteSlug === 'x')?.counted).toEqual({ higher: 1, lower: 0 });
	});

	it("goes with the user's account", async () => {
		const u = await createUser();
		await votes.castVote(u.id, 'x', higher);
		await deleteAccount(u.id);
		expect(await votes.votesFor('x')).toEqual([]);
	});
});
