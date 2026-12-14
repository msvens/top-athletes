import { fail } from '@sveltejs/kit';
import { z } from 'zod';
import { requireAdmin } from '$lib/server/auth/require';
import { parseForm, run } from '$lib/server/forms';
import { banUser, deleteUser, listUsers, unbanUser } from '$lib/server/users';
import type { Actions, PageServerLoad } from './$types';

const userId = z.object({ userId: z.string().min(1) });

export const load: PageServerLoad = async (event) => {
	requireAdmin(event);
	return { users: await listUsers() };
};

export const actions: Actions = {
	ban: async (event) => {
		requireAdmin(event);
		const form = await parseForm(
			event.request,
			userId.extend({ reason: z.string().trim().max(500).optional() })
		);
		if (!form) return fail(400, { error: 'Invalid form' });
		return run(() => banUser(form.userId, form.reason || null));
	},
	unban: async (event) => {
		requireAdmin(event);
		const form = await parseForm(event.request, userId);
		if (!form) return fail(400, { error: 'Invalid form' });
		return run(() => unbanUser(form.userId));
	},
	delete: async (event) => {
		requireAdmin(event);
		const form = await parseForm(event.request, userId);
		if (!form) return fail(400, { error: 'Invalid form' });
		return run(() => deleteUser(form.userId));
	}
};
