/**
 * Feedback kinds and statuses, shared by the browser (forms, labels) and the server (the database
 * enums in $lib/server/db/schema.ts), so the two can't drift.
 */
export const FEEDBACK_KINDS = [
	'missing-athlete',
	'fact-error',
	'placement',
	'dimension',
	'other'
] as const;
export type FeedbackKind = (typeof FEEDBACK_KINDS)[number];

/** `new` until the owner (or later the pipeline) looks at it; `hidden` is moderation. */
export const FEEDBACK_STATUSES = ['new', 'accepted', 'rejected', 'done', 'hidden'] as const;
export type FeedbackStatus = (typeof FEEDBACK_STATUSES)[number];

export const FEEDBACK_MAX_LENGTH = 2000;
