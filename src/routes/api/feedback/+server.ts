import { error, json } from '@sveltejs/kit';
import { createFeedback, feedbackInput, FeedbackError } from '$lib/server/feedback';
import { requireUser } from '$lib/server/auth/require';
import type { RequestHandler } from './$types';

// hooks.server.ts has already checked: signed in, not banned (for POST), same origin.

export const POST: RequestHandler = async ({ locals, request }) => {
	const parsed = feedbackInput.safeParse(await request.json().catch(() => null));
	if (!parsed.success) error(400, 'Invalid report');
	try {
		const row = await createFeedback(requireUser({ locals }).id, parsed.data);
		return json({ id: row.id }, { status: 201 });
	} catch (err) {
		if (err instanceof FeedbackError) error(429, err.message);
		throw err;
	}
};
