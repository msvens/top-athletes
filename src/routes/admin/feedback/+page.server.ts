import { fail } from '@sveltejs/kit';
import { z } from 'zod';
import { requireAdmin } from '$lib/server/auth/require';
import { parseForm, run } from '$lib/server/forms';
import { deleteFeedback, listFeedback, setFeedbackStatus, statusInput } from '$lib/server/feedback';
import { banUser } from '$lib/server/users';
import type { Actions, PageServerLoad } from './$types';

const id = z.object({ id: z.coerce.number().int().positive() });

// Everything, hidden and banned included: the page filters (page state, as on the ranking).
export const load: PageServerLoad = async (event) => {
	requireAdmin(event);
	return { feedback: await listFeedback({ includeBanned: true, includeHidden: true }) };
};

export const actions: Actions = {
	status: async (event) => {
		requireAdmin(event);
		const form = await parseForm(event.request, id.extend(statusInput.shape));
		if (!form) return fail(400, { error: 'Invalid form' });
		return run(() => setFeedbackStatus(form.id, form));
	},
	hide: async (event) => {
		requireAdmin(event);
		const form = await parseForm(event.request, id);
		if (!form) return fail(400, { error: 'Invalid form' });
		return run(() => setFeedbackStatus(form.id, { status: 'hidden' }));
	},
	delete: async (event) => {
		requireAdmin(event);
		const form = await parseForm(event.request, id);
		if (!form) return fail(400, { error: 'Invalid form' });
		return run(() => deleteFeedback(form.id));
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
