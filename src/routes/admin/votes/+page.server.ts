import { fail } from '@sveltejs/kit';
import { z } from 'zod';
import { requireAdmin } from '$lib/server/auth/require';
import { parseForm, run } from '$lib/server/forms';
import { banUser } from '$lib/server/users';
import { deleteVote, setVoteHidden, voteSummary, votesFor } from '$lib/server/votes';
import type { Actions, PageServerLoad } from './$types';

const id = z.object({ id: z.coerce.number().int().positive() });

// Every athlete with votes, and every vote with its author: the page groups and opens them
// (page state, as elsewhere). Volumes are small; fetching per athlete can come if they grow.
export const load: PageServerLoad = async (event) => {
	requireAdmin(event);
	const summary = await voteSummary();
	const lists = await Promise.all(summary.map((s) => votesFor(s.athleteSlug)));
	const votes: Record<string, Awaited<ReturnType<typeof votesFor>>> = {};
	summary.forEach((s, i) => (votes[s.athleteSlug] = lists[i]));
	return { summary, votes };
};

export const actions: Actions = {
	hide: async (event) => {
		requireAdmin(event);
		const form = await parseForm(event.request, id.extend({ hidden: z.enum(['true', 'false']) }));
		if (!form) return fail(400, { error: 'Invalid form' });
		return run(() => setVoteHidden(form.id, form.hidden === 'true'));
	},
	delete: async (event) => {
		requireAdmin(event);
		const form = await parseForm(event.request, id);
		if (!form) return fail(400, { error: 'Invalid form' });
		return run(() => deleteVote(form.id));
	},
	ban: async (event) => {
		requireAdmin(event);
		const form = await parseForm(
			event.request,
			z.object({ userId: z.string().min(1), reason: z.string().trim().max(500).optional() })
		);
		if (!form) return fail(400, { error: 'Invalid form' });
		return run(() => banUser(form.userId, form.reason || null));
	}
};
