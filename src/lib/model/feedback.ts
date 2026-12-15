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

/** The parts of an athlete page a report can point at (the flags beside each heading). */
export const FEEDBACK_SECTIONS = [
	'summary',
	'career',
	'story',
	'scores',
	'sport',
	'achievements',
	'photo'
] as const;
export type FeedbackSection = (typeof FEEDBACK_SECTIONS)[number];

/** "Should rank higher/lower": a signal with a required reason, never a lever on the ranking. */
export const VOTE_DIRECTIONS = ['higher', 'lower'] as const;
export type VoteDirection = (typeof VOTE_DIRECTIONS)[number];

export const VOTE_REASON = { min: 10, max: 1000 } as const;

/** Votes before an athlete is "talked about"; the smaller side's share that makes it "debated". */
export const TALK_MIN = 5;
export const DEBATE_SHARE = 1 / 3;
export type TalkLabel = 'talked-about' | 'debated';

/** The public label for an athlete's votes: whether, and how, people are discussing them. */
export function talkLabel(totals: { higher: number; lower: number }): TalkLabel | null {
	const count = totals.higher + totals.lower;
	if (count < TALK_MIN) return null;
	return Math.min(totals.higher, totals.lower) / count >= DEBATE_SHARE ? 'debated' : 'talked-about';
}
