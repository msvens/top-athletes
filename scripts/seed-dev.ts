/**
 * Fake users, votes and reports for a local database, so the vote labels, "What people say" and
 * the admin pages have something to show in development: `pnpm db:seed`.
 *
 * - Only runs against a database on localhost; anything else is refused.
 * - Safe to run again: it first deletes its own users (ids starting `seed-`), and their votes and
 *   reports go with them. Real accounts are never touched.
 * - Covers every state: "Debated" (split), "Talked about" (one-sided), an athlete under the
 *   threshold, a hidden vote, and a banned user whose votes don't count.
 */
import 'dotenv/config';
import postgres from 'postgres';

const url = process.env.DATABASE_URL;
if (!url) {
	console.error('DATABASE_URL is required');
	process.exit(1);
}
const host = new URL(url).hostname;
if (!['localhost', '127.0.0.1', '::1', ''].includes(host)) {
	console.error(`Refusing to seed ${host}: db:seed only runs against a local database.`);
	process.exit(1);
}

type Direction = 'higher' | 'lower';
type Vote = [user: number, direction: Direction, reason: string, hidden?: boolean];

const USERS = 12;
/** The last seed user is banned: their votes must not count. */
const BANNED = 12;

const votes: Record<string, Vote[]> = {
	// Debated: the smaller side has more than a third.
	'serena-williams': [
		[1, 'higher', 'Four majors in a row twice, and still winning them in her mid-thirties.'],
		[2, 'higher', 'Twenty-three majors in the Open era. Hard to argue with that.'],
		[3, 'higher', 'Dominated across three different generations of rivals.'],
		[4, 'lower', 'The women’s field was thinner in her prime than in the 1980s.'],
		[5, 'lower', 'Graf won a Golden Slam; that is a higher single-season peak.'],
		[6, 'lower', 'Long gaps away from the tour make the longevity score generous.'],
		[BANNED, 'higher', 'BEST EVER!!! visit my site for more'],
		[7, 'higher', 'this one is hidden by the admin', true]
	],
	'lionel-messi': [
		[1, 'lower', 'Club football inflates the numbers; internationally he took a long time.'],
		[2, 'higher', 'Eight Ballon d’Ors and a World Cup. Number one is about right.'],
		[3, 'lower', 'Pelé and Maradona won more with much less around them.'],
		[4, 'higher', 'Nobody has been that good for that long in the biggest sport.'],
		[8, 'lower', 'The model rewards football’s size more than his dominance.']
	],
	// Talked about: one-sided.
	'eliud-kipchoge': [
		[1, 'lower', 'Brilliant, but a marathoner runs two big races a year.'],
		[2, 'lower', 'Too far above sprinters who dominated much bigger fields.'],
		[5, 'lower', 'The sub-two run was not a legal race; it shouldn’t weigh in.'],
		[6, 'lower', 'Longevity is impressive, but the event is narrow.'],
		[9, 'lower', 'Should sit behind Gebrselassie, who ran everything from 5,000 m up.'],
		[10, 'higher', 'Two Olympic golds and a decade unbeaten over the distance.']
	],
	'don-bradman': [
		[3, 'higher', 'An average of 99.94 is the most dominant number in any sport.'],
		[4, 'higher', 'No athlete has ever been that far ahead of the next best.'],
		[7, 'higher', 'Cricket’s reach shouldn’t pull down a statistical outlier like this.'],
		[8, 'higher', 'He should be top ten whatever the sport’s size.'],
		[11, 'higher', 'Thirty-plus runs a game better than anyone else, for twenty years.']
	],
	// Under the threshold: no label yet, but the reasons can still be read.
	'simone-biles': [
		[2, 'higher', 'She has elements named after her that nobody else can do.'],
		[9, 'higher', 'Most decorated gymnast ever, with years of no real rival.']
	],
	'wayne-gretzky': [[10, 'higher', 'More assists than anyone else has points. Enough said.']],
	'usain-bolt': [
		[5, 'lower', 'Nine seconds a race; a sprinter’s career is mostly waiting.'],
		[11, 'higher', 'Three Olympics in a row winning both sprints.']
	]
};

type Kind = 'missing-athlete' | 'fact-error' | 'placement' | 'dimension' | 'other';
type Report = [
	user: number,
	kind: Kind,
	slug: string | null,
	section: string | null,
	body: string,
	status?: string,
	note?: string
];

const reports: Report[] = [
	[1, 'fact-error', 'serena-williams', 'story', 'The 2026 comeback was doubles only, not singles.'],
	[
		2,
		'fact-error',
		'eliud-kipchoge',
		'achievements',
		'The Berlin record time looks off by a few seconds.',
		'accepted',
		'Checking against World Athletics.'
	],
	[3, 'missing-athlete', null, null, 'Where is Martina Navratilova? She should be in.'],
	[
		4,
		'placement',
		'lionel-messi',
		null,
		'Above Pelé feels wrong.',
		'rejected',
		'The ranking follows the model; see “How it works”.'
	],
	[5, 'dimension', null, null, 'Count Olympic medals as their own factor.'],
	[6, 'fact-error', 'don-bradman', 'photo', 'The photo looks like a different player.', 'done'],
	[BANNED, 'other', null, null, 'Cheap tickets here!!!', 'hidden']
];

const sql = postgres(url, { max: 1 });
const id = (n: number) => `seed-${String(n).padStart(2, '0')}`;

try {
	await sql.begin(async (tx) => {
		// Their votes and reports go too (on delete cascade).
		const removed = await tx`delete from "user" where id like 'seed-%' returning id`;
		for (let n = 1; n <= USERS; n++) {
			const banned = n === BANNED;
			await tx`
				insert into "user" (id, name, email, email_verified, banned, ban_reason, created_at, updated_at)
				values (${id(n)}, ${`Seed User ${n}`}, ${`seed${n}@example.test`}, true,
					${banned}, ${banned ? 'spam (seed)' : null},
					now() - ${`${30 - n} days`}::interval, now())`;
		}
		let hours = 0;
		for (const [slug, list] of Object.entries(votes)) {
			for (const [user, direction, reason, hidden] of list) {
				hours += 5;
				await tx`
					insert into athlete_vote (user_id, athlete_slug, direction, reason, hidden, created_at, updated_at)
					values (${id(user)}, ${slug}, ${direction}, ${reason}, ${hidden ?? false},
						now() - ${`${hours} hours`}::interval, now() - ${`${hours} hours`}::interval)`;
			}
		}
		for (const [user, kind, slug, section, body, status, note] of reports) {
			hours += 7;
			await tx`
				insert into feedback (user_id, kind, athlete_slug, section, body, status, note, created_at, updated_at)
				values (${id(user)}, ${kind}, ${slug}, ${section}, ${body}, ${status ?? 'new'}, ${note ?? null},
					now() - ${`${hours} hours`}::interval, now() - ${`${hours} hours`}::interval)`;
		}
		const voteCount = Object.values(votes).reduce((n, list) => n + list.length, 0);
		console.log(
			`Seeded ${USERS} users (removed ${removed.length} old), ${voteCount} votes on ` +
				`${Object.keys(votes).length} athletes and ${reports.length} reports.`
		);
	});
} catch (err) {
	console.error('Seeding failed:', err);
	process.exitCode = 1;
} finally {
	await sql.end();
}
