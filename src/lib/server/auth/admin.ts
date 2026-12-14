import { and, eq } from 'drizzle-orm';
import { ADMIN_GOOGLE_ID } from '$app/env/private';
import { db } from '$lib/server/db/client';
import { account } from '$lib/server/db/schema';

/**
 * The one admin: the user linked to the Google account whose ID (Google's stable `sub`, like
 * GitHub's numeric ID in msvens/cv) is ADMIN_GOOGLE_ID. The link only comes from signing in with
 * that Google account; an email-code account with any other address never qualifies. (A code sent
 * to the admin's own address reaches the same user, which needs that inbox, and so the Google
 * account, anyway.) Looked up per request, so nothing is stored that could drift.
 */
export function isAdminAccount(
	accounts: { providerId: string; accountId: string }[],
	adminGoogleId: string
): boolean {
	return accounts.some((a) => a.providerId === 'google' && a.accountId === adminGoogleId);
}

export async function isAdminUser(userId: string): Promise<boolean> {
	const rows = await db
		.select({ providerId: account.providerId, accountId: account.accountId })
		.from(account)
		.where(and(eq(account.userId, userId), eq(account.providerId, 'google')));
	return isAdminAccount(rows, ADMIN_GOOGLE_ID);
}
