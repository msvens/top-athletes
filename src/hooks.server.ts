import { error, redirect, type Handle } from '@sveltejs/kit';
import { sequence } from '@sveltejs/kit/hooks';
import { authHandle } from '$lib/server/auth';
import { checkRequest } from '$lib/server/auth/guard';

/** Applies the rules in guard.ts; the rules themselves live (and are tested) there. */
const guardHandle: Handle = async ({ event, resolve }) => {
	const verdict = checkRequest({
		method: event.request.method,
		path: event.url.pathname,
		origin: event.request.headers.get('origin'),
		ownOrigin: event.url.origin,
		signedIn: !!event.locals.user,
		banned: !!event.locals.user?.banned,
		isAdmin: event.locals.isAdmin
	});
	if (!verdict.allow) {
		if ('redirect' in verdict) redirect(303, verdict.redirect);
		error(verdict.status, verdict.message);
	}
	const response = await resolve(event);
	if (verdict.noStore) response.headers.set('cache-control', 'private, no-store');
	return response;
};

// The session first (it also serves /api/auth/*), then the rules that use it.
export const handle = sequence(authHandle, guardHandle);
