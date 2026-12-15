import { error, json } from '@sveltejs/kit';
import { requireUser } from '$lib/server/auth/require';
import {
	castVote,
	reasonsFor,
	slugInput,
	voteInput,
	voteOf,
	VoteError,
	voteTotals,
	withdrawVote
} from '$lib/server/votes';
import type { RequestHandler } from './$types';

// hooks.server.ts has already checked: signed in, not banned (for writes), same origin.

function slugOf(params: { slug: string }) {
	const slug = slugInput.safeParse(params.slug);
	if (!slug.success) error(400, 'Invalid athlete');
	return slug.data;
}

/** Your vote, what people say (no names), and for the admin the exact totals. */
export const GET: RequestHandler = async (event) => {
	const user = requireUser(event);
	const slug = slugOf(event.params);
	const [mine, reasons, totals] = await Promise.all([
		voteOf(user.id, slug),
		reasonsFor(slug),
		event.locals.isAdmin ? voteTotals(slug) : null
	]);
	return json({ mine, reasons, totals });
};

export const PUT: RequestHandler = async (event) => {
	const user = requireUser(event);
	const slug = slugOf(event.params);
	const parsed = voteInput.safeParse(await event.request.json().catch(() => null));
	if (!parsed.success) error(400, 'Invalid vote');
	try {
		await castVote(user.id, slug, parsed.data);
	} catch (err) {
		if (err instanceof VoteError) error(429, err.message);
		throw err;
	}
	return json({ ok: true });
};

export const DELETE: RequestHandler = async (event) => {
	const user = requireUser(event);
	await withdrawVote(user.id, slugOf(event.params));
	return json({ ok: true });
};
