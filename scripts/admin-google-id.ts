/**
 * Prints the Google account ID linked to an email, for ADMIN_GOOGLE_ID. Sign in once with Google
 * first (the account must exist), then: `pnpm admin:google-id you@gmail.com`.
 */
import 'dotenv/config';
import postgres from 'postgres';

const email = process.argv[2];
const url = process.env.DATABASE_URL;
if (!email || !url) {
	console.error('Usage: pnpm admin:google-id <email>   (DATABASE_URL must be set)');
	process.exit(1);
}

const sql = postgres(url, { max: 1 });
const rows = await sql<{ account_id: string }[]>`
	select a.account_id from account a join "user" u on u.id = a.user_id
	where a.provider_id = 'google' and lower(u.email) = lower(${email})`;
await sql.end();

if (rows.length === 0) {
	console.error(
		`No Google sign-in for ${email} yet. Sign in with Google once, then run this again.`
	);
	process.exit(1);
}
console.log(`ADMIN_GOOGLE_ID=${rows[0].account_id}`);
