/**
 * The database: Better Auth's tables (generated, in auth-schema.ts) and the app's own. Data about
 * athletes and sports never lives here; it stays in the repo (`data/`). Change a table here, then
 * `pnpm db:generate` writes the migration.
 */
import {
	boolean,
	index,
	pgEnum,
	pgTable,
	serial,
	text,
	timestamp,
	uniqueIndex,
	varchar
} from 'drizzle-orm/pg-core';
import {
	FEEDBACK_KINDS,
	FEEDBACK_MAX_LENGTH,
	FEEDBACK_SECTIONS,
	FEEDBACK_STATUSES,
	VOTE_DIRECTIONS,
	VOTE_REASON
} from '$lib/model/feedback';
import { user } from './auth-schema';

export * from './auth-schema';

export * from '$lib/model/feedback';

export const feedbackKind = pgEnum('feedback_kind', FEEDBACK_KINDS);
export const feedbackStatus = pgEnum('feedback_status', FEEDBACK_STATUSES);
export const feedbackSection = pgEnum('feedback_section', FEEDBACK_SECTIONS);
export const voteDirection = pgEnum('vote_direction', VOTE_DIRECTIONS);

/** What a signed-in visitor reported. Private: only the author and the admin see it. */
export const feedback = pgTable(
	'feedback',
	{
		id: serial('id').primaryKey(),
		// Deleting a user (by themselves or the admin) deletes everything they wrote.
		userId: text('user_id')
			.notNull()
			.references(() => user.id, { onDelete: 'cascade' }),
		kind: feedbackKind('kind').notNull(),
		athleteSlug: text('athlete_slug'),
		/** The part of the athlete page it is about (a section's flag), if any. */
		section: feedbackSection('section'),
		body: varchar('body', { length: FEEDBACK_MAX_LENGTH }).notNull(),
		status: feedbackStatus('status').notNull().default('new'),
		/** The admin's (or the pipeline's) note on what was done. */
		note: text('note'),
		createdAt: timestamp('created_at').defaultNow().notNull(),
		updatedAt: timestamp('updated_at')
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull()
	},
	(table) => [
		index('feedback_user_idx').on(table.userId, table.createdAt),
		index('feedback_status_idx').on(table.status, table.createdAt)
	]
);
export type Feedback = typeof feedback.$inferSelect;

/**
 * The Gmail account sign-in codes are sent from, connected by the admin in /admin/mail (one row).
 * The refresh token is encrypted ($lib/server/crypto.ts).
 */
export const mailSender = pgTable('mail_sender', {
	id: text('id').primaryKey().default('gmail'),
	email: text('email').notNull(),
	refreshToken: text('refresh_token').notNull(),
	connectedAt: timestamp('connected_at').defaultNow().notNull()
});

/**
 * "Should rank higher/lower", one per user and athlete, with a required reason. Reasons are shown
 * to signed-in visitors without names; the counts only as a label (talkLabel). Never a lever.
 */
export const athleteVote = pgTable(
	'athlete_vote',
	{
		id: serial('id').primaryKey(),
		userId: text('user_id')
			.notNull()
			.references(() => user.id, { onDelete: 'cascade' }),
		athleteSlug: text('athlete_slug').notNull(),
		direction: voteDirection('direction').notNull(),
		reason: varchar('reason', { length: VOTE_REASON.max }).notNull(),
		/** Moderation: left out of the label and the public reasons. */
		hidden: boolean('hidden').notNull().default(false),
		createdAt: timestamp('created_at').defaultNow().notNull(),
		updatedAt: timestamp('updated_at')
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull()
	},
	(table) => [
		uniqueIndex('athlete_vote_user_athlete_idx').on(table.userId, table.athleteSlug),
		index('athlete_vote_athlete_idx').on(table.athleteSlug)
	]
);
