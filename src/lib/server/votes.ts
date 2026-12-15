/**
 * "Should rank higher/lower" votes. Signals for the owner and later the pipeline, never levers:
 * nothing here changes a score or a rank.
 */
import { and, count, desc, eq, gte, max, sql } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '$lib/server/db/client';
import { athleteVote, user, VOTE_DIRECTIONS, VOTE_REASON } from '$lib/server/db/schema';

/** Votes cast or changed per user over the last 24 hours. */
export const DAILY_VOTES = 30;

export class VoteError extends Error {
	constructor(
		readonly code: 'limit' | 'not-found',
		message: string
	) {
		super(message);
	}
}

export const slugInput = z.string().regex(/^[a-z0-9-]{1,100}$/);

export const voteInput = z.object({
	direction: z.enum(VOTE_DIRECTIONS),
	reason: z.string().trim().min(VOTE_REASON.min).max(VOTE_REASON.max)
});
export type VoteInput = z.infer<typeof voteInput>;

/** Counted, shown publicly: not hidden, and not by a banned user. */
const counted = and(eq(athleteVote.hidden, false), eq(user.banned, false));

/** Casts or changes the user's vote on the athlete. A changed vote is un-hidden (it is new text). */
export async function castVote(userId: string, slug: string, input: VoteInput, now = new Date()) {
	const since = new Date(now.getTime() - 24 * 60 * 60 * 1000);
	const [{ n }] = await db
		.select({ n: count() })
		.from(athleteVote)
		.where(and(eq(athleteVote.userId, userId), gte(athleteVote.updatedAt, since)));
	if (n >= DAILY_VOTES)
		throw new VoteError('limit', `At most ${DAILY_VOTES} votes a day. Thanks for all the input!`);
	const values = { ...input, hidden: false, updatedAt: now };
	await db
		.insert(athleteVote)
		.values({ userId, athleteSlug: slug, ...values, createdAt: now })
		.onConflictDoUpdate({ target: [athleteVote.userId, athleteVote.athleteSlug], set: values });
}

export async function withdrawVote(userId: string, slug: string) {
	await db
		.delete(athleteVote)
		.where(and(eq(athleteVote.userId, userId), eq(athleteVote.athleteSlug, slug)));
}

const mine = {
	athleteSlug: athleteVote.athleteSlug,
	direction: athleteVote.direction,
	reason: athleteVote.reason,
	hidden: athleteVote.hidden,
	updatedAt: athleteVote.updatedAt
};

export async function voteOf(userId: string, slug: string) {
	const [row] = await db
		.select(mine)
		.from(athleteVote)
		.where(and(eq(athleteVote.userId, userId), eq(athleteVote.athleteSlug, slug)));
	return row ?? null;
}

/** A user's votes, newest first (the account page). */
export function votesOf(userId: string) {
	return db
		.select(mine)
		.from(athleteVote)
		.where(eq(athleteVote.userId, userId))
		.orderBy(desc(athleteVote.updatedAt));
}

export async function voteTotals(slug: string): Promise<{ higher: number; lower: number }> {
	const rows = await db
		.select({ direction: athleteVote.direction, n: count() })
		.from(athleteVote)
		.innerJoin(user, eq(athleteVote.userId, user.id))
		.where(and(eq(athleteVote.athleteSlug, slug), counted))
		.groupBy(athleteVote.direction);
	const of = (d: string) => rows.find((r) => r.direction === d)?.n ?? 0;
	return { higher: of('higher'), lower: of('lower') };
}

/** What people say, for signed-in visitors: no user fields at all, newest first. */
export function reasonsFor(slug: string) {
	return db
		.select({
			direction: athleteVote.direction,
			reason: athleteVote.reason,
			updatedAt: athleteVote.updatedAt
		})
		.from(athleteVote)
		.innerJoin(user, eq(athleteVote.userId, user.id))
		.where(and(eq(athleteVote.athleteSlug, slug), counted))
		.orderBy(desc(athleteVote.updatedAt), desc(athleteVote.id));
}

/** The admin's overview: every athlete with votes, most recently active first. */
export function voteSummary() {
	return db
		.select({
			athleteSlug: athleteVote.athleteSlug,
			higher: sql<number>`count(*) filter (where ${athleteVote.direction} = 'higher')`.mapWith(
				Number
			),
			lower: sql<number>`count(*) filter (where ${athleteVote.direction} = 'lower')`.mapWith(
				Number
			),
			hidden: sql<number>`count(*) filter (where ${athleteVote.hidden})`.mapWith(Number),
			/** What the public label counts: neither hidden nor by a banned user. */
			counted: {
				higher:
					sql<number>`count(*) filter (where ${athleteVote.direction} = 'higher' and not ${athleteVote.hidden} and not ${user.banned})`.mapWith(
						Number
					),
				lower:
					sql<number>`count(*) filter (where ${athleteVote.direction} = 'lower' and not ${athleteVote.hidden} and not ${user.banned})`.mapWith(
						Number
					)
			},
			latest: max(athleteVote.updatedAt)
		})
		.from(athleteVote)
		.innerJoin(user, eq(athleteVote.userId, user.id))
		.groupBy(athleteVote.athleteSlug)
		.orderBy(desc(max(athleteVote.updatedAt)));
}

/** Every vote on the athlete with its author (admin). */
export function votesFor(slug: string) {
	return db
		.select({
			id: athleteVote.id,
			direction: athleteVote.direction,
			reason: athleteVote.reason,
			hidden: athleteVote.hidden,
			updatedAt: athleteVote.updatedAt,
			userId: user.id,
			userName: user.name,
			userEmail: user.email,
			userBanned: user.banned
		})
		.from(athleteVote)
		.innerJoin(user, eq(athleteVote.userId, user.id))
		.where(eq(athleteVote.athleteSlug, slug))
		.orderBy(desc(athleteVote.updatedAt), desc(athleteVote.id));
}

export async function setVoteHidden(id: number, hidden: boolean) {
	const rows = await db
		.update(athleteVote)
		// Keeps updated_at: moderation isn't the author's activity (their daily limit, the order).
		.set({ hidden, updatedAt: sql`${athleteVote.updatedAt}` })
		.where(eq(athleteVote.id, id))
		.returning({ id: athleteVote.id });
	if (!rows.length) throw new VoteError('not-found', 'No such vote');
}

export async function deleteVote(id: number) {
	const rows = await db
		.delete(athleteVote)
		.where(eq(athleteVote.id, id))
		.returning({ id: athleteVote.id });
	if (!rows.length) throw new VoteError('not-found', 'No such vote');
}
