/** The connected Gmail sender, in the database with its refresh token encrypted. */
import { eq } from 'drizzle-orm';
import { BETTER_AUTH_SECRET } from '$app/env/private';
import { decrypt, deriveKey, encrypt } from '$lib/server/crypto';
import { db } from '$lib/server/db/client';
import { mailSender } from '$lib/server/db/schema';

const ID = 'gmail';
const key = () => deriveKey(BETTER_AUTH_SECRET, 'gmail-sender');

export interface SenderStatus {
	email: string;
	connectedAt: Date;
}

export async function senderStatus(): Promise<SenderStatus | null> {
	const [row] = await db
		.select({ email: mailSender.email, connectedAt: mailSender.connectedAt })
		.from(mailSender)
		.where(eq(mailSender.id, ID));
	return row ?? null;
}

/** The sender with its decrypted refresh token, for sending. */
export async function loadSender(): Promise<{ email: string; refreshToken: string } | null> {
	const [row] = await db.select().from(mailSender).where(eq(mailSender.id, ID));
	return row ? { email: row.email, refreshToken: decrypt(row.refreshToken, key()) } : null;
}

export async function saveSender(email: string, refreshToken: string): Promise<void> {
	const values = {
		id: ID,
		email,
		refreshToken: encrypt(refreshToken, key()),
		connectedAt: new Date()
	};
	await db
		.insert(mailSender)
		.values(values)
		.onConflictDoUpdate({ target: mailSender.id, set: values });
}

export async function removeSender(): Promise<void> {
	await db.delete(mailSender).where(eq(mailSender.id, ID));
}
