/**
 * Moderation of users. Done directly in the database rather than through Better Auth's admin
 * endpoints, which would need the admin to carry a stored role; the admin is decided by
 * ADMIN_GOOGLE_ID instead. Better Auth's admin plugin still enforces the ban at sign-in.
 */
import { count, desc, eq } from 'drizzle-orm';
import { isAdminUser } from '$lib/server/auth/admin';
import { db } from '$lib/server/db/client';
import { feedback, session, user } from '$lib/server/db/schema';

export class UserError extends Error {}

export function listUsers() {
	return db
		.select({
			id: user.id,
			name: user.name,
			email: user.email,
			banned: user.banned,
			banReason: user.banReason,
			createdAt: user.createdAt,
			feedback: count(feedback.id)
		})
		.from(user)
		.leftJoin(feedback, eq(feedback.userId, user.id))
		.groupBy(user.id)
		.orderBy(desc(user.createdAt));
}

async function notTheAdmin(id: string) {
	if (await isAdminUser(id))
		throw new UserError("The admin account can't be banned or deleted here");
}

/** Blocks sign-in and signs the user out everywhere; their reports drop out of the lists. */
export async function banUser(id: string, reason: string | null) {
	await notTheAdmin(id);
	const rows = await db
		.update(user)
		.set({ banned: true, banReason: reason })
		.where(eq(user.id, id))
		.returning({ id: user.id });
	if (!rows.length) throw new UserError('No such user');
	await db.delete(session).where(eq(session.userId, id));
}

export async function unbanUser(id: string) {
	await db
		.update(user)
		.set({ banned: false, banReason: null, banExpires: null })
		.where(eq(user.id, id));
}

/** The user and everything that belongs to them (sessions, accounts, feedback: by cascade). */
export async function deleteUser(id: string) {
	await notTheAdmin(id);
	await deleteAccount(id);
}

/** A user deleting themselves (the admin may too: signing in with Google again recreates it). */
export async function deleteAccount(id: string) {
	await db.delete(user).where(eq(user.id, id));
}
