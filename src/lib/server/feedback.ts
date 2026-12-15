/**
 * Visitors' feedback: stored for the owner (and later the pipeline) to judge. It never changes the
 * data in `data/`; that only happens through the repo.
 */
import { and, count, desc, eq, gte, ne, type SQL } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '$lib/server/db/client';
import {
	FEEDBACK_KINDS,
	FEEDBACK_MAX_LENGTH,
	FEEDBACK_SECTIONS,
	FEEDBACK_STATUSES,
	feedback,
	user,
	type FeedbackKind,
	type FeedbackStatus
} from '$lib/server/db/schema';

/** Per user, over the last 24 hours. */
export const DAILY_LIMIT = 10;

/** Expected refusals, shown to the visitor; anything else is a bug and is thrown. */
export class FeedbackError extends Error {
	constructor(
		readonly code: 'limit' | 'not-found',
		message: string
	) {
		super(message);
	}
}

export const feedbackInput = z.object({
	kind: z.enum(FEEDBACK_KINDS),
	athleteSlug: z
		.string()
		.regex(/^[a-z0-9-]{1,100}$/)
		.nullish()
		.transform((s) => s ?? null),
	section: z
		.enum(FEEDBACK_SECTIONS)
		.nullish()
		.transform((s) => s ?? null),
	body: z.string().trim().min(1).max(FEEDBACK_MAX_LENGTH)
});
export type FeedbackInput = z.infer<typeof feedbackInput>;

export async function createFeedback(userId: string, input: FeedbackInput, now = new Date()) {
	const since = new Date(now.getTime() - 24 * 60 * 60 * 1000);
	const [{ n }] = await db
		.select({ n: count() })
		.from(feedback)
		.where(and(eq(feedback.userId, userId), gte(feedback.createdAt, since)));
	if (n >= DAILY_LIMIT)
		throw new FeedbackError('limit', `At most ${DAILY_LIMIT} reports a day. Thanks for the help!`);
	const [row] = await db
		.insert(feedback)
		.values({ userId, ...input, createdAt: now, updatedAt: now })
		.returning();
	return row;
}

/** What a user has sent, newest first. */
export function feedbackOf(userId: string) {
	return db
		.select({
			id: feedback.id,
			kind: feedback.kind,
			athleteSlug: feedback.athleteSlug,
			section: feedback.section,
			body: feedback.body,
			status: feedback.status,
			note: feedback.note,
			createdAt: feedback.createdAt
		})
		.from(feedback)
		.where(eq(feedback.userId, userId))
		.orderBy(desc(feedback.createdAt), desc(feedback.id));
}

export interface FeedbackFilter {
	status?: FeedbackStatus;
	kind?: FeedbackKind;
	/** Include reports from banned users (left out by default, as moderated). */
	includeBanned?: boolean;
	/** Without a status filter, also include hidden reports (left out by default). */
	includeHidden?: boolean;
}

/**
 * The admin's list, newest first, with each author. Moderated reports (hidden, or by banned
 * users) are left out unless asked for.
 */
export function listFeedback(filter: FeedbackFilter = {}) {
	const where: SQL[] = [];
	if (filter.status) where.push(eq(feedback.status, filter.status));
	else if (!filter.includeHidden) where.push(ne(feedback.status, 'hidden'));
	if (filter.kind) where.push(eq(feedback.kind, filter.kind));
	if (!filter.includeBanned) where.push(eq(user.banned, false));
	return db
		.select({
			id: feedback.id,
			kind: feedback.kind,
			athleteSlug: feedback.athleteSlug,
			section: feedback.section,
			body: feedback.body,
			status: feedback.status,
			note: feedback.note,
			createdAt: feedback.createdAt,
			userId: user.id,
			userName: user.name,
			userEmail: user.email,
			userBanned: user.banned
		})
		.from(feedback)
		.innerJoin(user, eq(feedback.userId, user.id))
		.where(and(...where))
		.orderBy(desc(feedback.createdAt), desc(feedback.id));
}

export const statusInput = z.object({
	status: z.enum(FEEDBACK_STATUSES),
	note: z
		.string()
		.trim()
		.max(1000)
		.transform((s) => s || null)
		.optional()
});

export async function setFeedbackStatus(id: number, input: z.infer<typeof statusInput>) {
	const [row] = await db
		.update(feedback)
		.set({ status: input.status, ...(input.note !== undefined && { note: input.note }) })
		.where(eq(feedback.id, id))
		.returning({ id: feedback.id });
	if (!row) throw new FeedbackError('not-found', 'No such report');
}

export async function deleteFeedback(id: number) {
	const rows = await db.delete(feedback).where(eq(feedback.id, id)).returning({ id: feedback.id });
	if (!rows.length) throw new FeedbackError('not-found', 'No such report');
}
