import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('$app/env/private', () => ({ ADMIN_GOOGLE_ID: '1001' }));
vi.mock('$lib/server/db/client', () => import('$lib/server/testing/testDb'));

const { createUser, resetDb } = await import('$lib/server/testing/testDb');
const {
	createFeedback,
	DAILY_LIMIT,
	deleteFeedback,
	feedbackInput,
	feedbackOf,
	FeedbackError,
	listFeedback,
	setFeedbackStatus
} = await import('./feedback');
const { banUser, deleteAccount, deleteUser, listUsers, unbanUser, UserError } =
	await import('./users');

const report = {
	kind: 'fact-error' as const,
	athleteSlug: 'usain-bolt',
	section: null,
	body: 'Wrong year'
};

beforeEach(resetDb);

describe('feedbackInput', () => {
	it('trims the text and accepts a missing athlete', () => {
		expect(feedbackInput.parse({ kind: 'other', body: '  hi  ' })).toEqual({
			kind: 'other',
			athleteSlug: null,
			section: null,
			body: 'hi'
		});
	});

	it('takes the section a flag points at, and nothing else', () => {
		expect(feedbackInput.parse({ ...report, section: 'story' }).section).toBe('story');
		expect(feedbackInput.safeParse({ ...report, section: 'database' }).success).toBe(false);
	});

	it('refuses empty text, unknown kinds and odd slugs', () => {
		expect(feedbackInput.safeParse({ kind: 'other', body: '   ' }).success).toBe(false);
		expect(feedbackInput.safeParse({ kind: 'spam', body: 'x' }).success).toBe(false);
		expect(feedbackInput.safeParse({ ...report, athleteSlug: '../etc' }).success).toBe(false);
	});
});

describe('feedback', () => {
	it('stores a report as new and shows it to its author', async () => {
		const u = await createUser();
		await createFeedback(u.id, report);
		const mine = await feedbackOf(u.id);
		expect(mine).toHaveLength(1);
		expect(mine[0]).toMatchObject({ ...report, status: 'new' });
	});

	it(`allows ${DAILY_LIMIT} reports a day per user`, async () => {
		const u = await createUser();
		const now = new Date('2026-12-13T12:00:00Z');
		for (let i = 0; i < DAILY_LIMIT; i++) await createFeedback(u.id, report, now);
		await expect(createFeedback(u.id, report, now)).rejects.toThrow(FeedbackError);
		// A day later the window has moved on.
		await expect(
			createFeedback(u.id, report, new Date('2026-12-14T12:00:01Z'))
		).resolves.toBeTruthy();
	});

	it("leaves hidden reports and banned users' reports out of the admin list", async () => {
		const a = await createUser();
		const b = await createUser();
		const kept = await createFeedback(a.id, report);
		const hidden = await createFeedback(a.id, { ...report, body: 'hide me' });
		await createFeedback(b.id, { ...report, body: 'from b' });
		await setFeedbackStatus(hidden.id, { status: 'hidden' });
		await banUser(b.id, 'spam');

		expect((await listFeedback()).map((f) => f.id)).toEqual([kept.id]);
		expect((await listFeedback({ status: 'hidden' })).map((f) => f.id)).toEqual([hidden.id]);
		expect(await listFeedback({ includeBanned: true })).toHaveLength(2);
		expect(await listFeedback({ includeBanned: true, includeHidden: true })).toHaveLength(3);
	});

	it('sets a status with a note, and deletes', async () => {
		const u = await createUser();
		const f = await createFeedback(u.id, report);
		await setFeedbackStatus(f.id, { status: 'done', note: 'Fixed in the data' });
		expect((await feedbackOf(u.id))[0]).toMatchObject({
			status: 'done',
			note: 'Fixed in the data'
		});
		await deleteFeedback(f.id);
		expect(await feedbackOf(u.id)).toEqual([]);
		await expect(deleteFeedback(f.id)).rejects.toThrow(FeedbackError);
	});
});

describe('users', () => {
	const google = (id: string) => ({ providerId: 'google', accountId: id });

	it('counts each user’s reports', async () => {
		const u = await createUser();
		await createUser();
		await createFeedback(u.id, report);
		await createFeedback(u.id, report);
		const counts = Object.fromEntries((await listUsers()).map((r) => [r.id, r.feedback]));
		expect(counts[u.id]).toBe(2);
	});

	it('bans and unbans', async () => {
		const u = await createUser();
		await banUser(u.id, 'spam');
		expect((await listUsers())[0]).toMatchObject({ banned: true, banReason: 'spam' });
		await unbanUser(u.id);
		expect((await listUsers())[0]).toMatchObject({ banned: false, banReason: null });
	});

	it('deletes a user with everything they wrote', async () => {
		const u = await createUser({}, google('42'));
		await createFeedback(u.id, report);
		await deleteUser(u.id);
		expect(await listUsers()).toEqual([]);
		expect(await listFeedback({ includeBanned: true })).toEqual([]);
	});

	it('never bans or deletes the admin from the admin pages', async () => {
		const admin = await createUser({}, google('1001'));
		await expect(banUser(admin.id, null)).rejects.toThrow(UserError);
		await expect(deleteUser(admin.id)).rejects.toThrow(UserError);
		// …but the admin can delete their own account.
		await deleteAccount(admin.id);
		expect(await listUsers()).toEqual([]);
	});
});
