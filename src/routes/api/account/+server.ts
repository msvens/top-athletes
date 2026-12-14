import { json } from '@sveltejs/kit';
import { deleteAccount } from '$lib/server/users';
import { requireUser } from '$lib/server/auth/require';
import type { RequestHandler } from './$types';

/**
 * Deletes the signed-in user and everything they wrote. Their sessions go with the user, so the
 * session cookie is dead afterwards; the page then signs out to clear it.
 */
export const DELETE: RequestHandler = async ({ locals }) => {
	await deleteAccount(requireUser({ locals }).id);
	return json({ deleted: true });
};
