import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('$app/env/private', () => ({ ADMIN_GOOGLE_ID: '1001' }));
vi.mock('$lib/server/db/client', () => import('$lib/server/testing/testDb'));

const { createUser, resetDb } = await import('$lib/server/testing/testDb');
const { isAdminAccount, isAdminUser } = await import('./admin');

beforeEach(resetDb);

describe('isAdminAccount', () => {
	it('matches only a Google account with the configured ID', () => {
		expect(isAdminAccount([{ providerId: 'google', accountId: '1001' }], '1001')).toBe(true);
		expect(isAdminAccount([{ providerId: 'google', accountId: '1002' }], '1001')).toBe(false);
		expect(isAdminAccount([{ providerId: 'credential', accountId: '1001' }], '1001')).toBe(false);
		expect(isAdminAccount([], '1001')).toBe(false);
	});
});

describe('isAdminUser', () => {
	it('is the user linked to the admin Google account', async () => {
		const admin = await createUser({}, { providerId: 'google', accountId: '1001' });
		expect(await isAdminUser(admin.id)).toBe(true);
	});

	it('is not a user who signed in by email code only', async () => {
		await createUser({}, { providerId: 'google', accountId: '1001' });
		const byCode = await createUser({ email: 'someone@example.com' });
		expect(await isAdminUser(byCode.id)).toBe(false);
	});
});
