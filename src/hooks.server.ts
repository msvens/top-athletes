import { error, redirect, type Handle } from '@sveltejs/kit';
import { sequence } from '@sveltejs/kit/hooks';
import { EMAIL_SIGNIN } from '$app/env/public';
import { authHandle } from '$lib/server/auth';
import { checkRequest, codeSignInClosed } from '$lib/server/auth/guard';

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

/** Code sign-in switched off (EMAIL_SIGNIN): its endpoints answer 404 before Better Auth sees them. */
const codeSignInGate: Handle = ({ event, resolve }) => {
	if (codeSignInClosed(event.url.pathname, EMAIL_SIGNIN)) error(404, 'Not found');
	return resolve(event);
};

// The code sign-in gate before Better Auth, then the session (which also serves /api/auth/*), then
// the rules that use it.
export const handle = sequence(codeSignInGate, authHandle, guardHandle);
