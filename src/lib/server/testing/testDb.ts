/**
 * TEST-ONLY: an in-memory Postgres (PGlite) with the real migrations applied, standing in for
 * `$lib/server/db/client` so services are tested against a real database (as in msvens/cv):
 *
 *   vi.mock('$lib/server/db/client', () => import('$lib/server/testing/testDb'));
 *
 * Vitest isolates modules per test file, so each file gets its own fresh database.
 */
import { PGlite } from '@electric-sql/pglite';
import { sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import * as schema from '$lib/server/db/schema';

const client = new PGlite();

export const db = drizzle(client, { schema });

// The same folder scripts/migrate.ts applies; relative to the repo root, where tests run.
await migrate(db, { migrationsFolder: 'drizzle/migrations' });

/** Empty every table, for a clean slate between tests in one file. */
export async function resetDb(): Promise<void> {
	await db.execute(
		sql`TRUNCATE athlete_vote, mail_sender, feedback, rate_limit, verification, account, session, "user" RESTART IDENTITY CASCADE`
	);
}

let next = 0;
/** A user row (and optionally a linked account), as Better Auth would create it. */
export async function createUser(
	fields: Partial<typeof schema.user.$inferInsert> = {},
	account?: { providerId: string; accountId: string }
) {
	next += 1;
	const [row] = await db
		.insert(schema.user)
		.values({ id: `u${next}`, name: `User ${next}`, email: `u${next}@example.com`, ...fields })
		.returning();
	if (account)
		await db.insert(schema.account).values({ id: `a${next}`, userId: row.id, ...account });
	return row;
}
