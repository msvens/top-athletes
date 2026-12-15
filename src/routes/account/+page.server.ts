import { redirect } from '@sveltejs/kit';
import { feedbackOf } from '$lib/server/feedback';
import { votesOf } from '$lib/server/votes';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	if (!locals.user) redirect(303, '/signin');
	return {
		email: locals.user.email,
		isAdmin: locals.isAdmin,
		feedback: await feedbackOf(locals.user.id),
		votes: await votesOf(locals.user.id)
	};
};
