import { error, type RequestEvent } from '@sveltejs/kit';

type Event = Pick<RequestEvent, 'locals'>;

/**
 * The signed-in user, for endpoints the hook already restricts to signed-in visitors; throws 401
 * if one is ever reached without a session, rather than asserting it away.
 */
export function requireUser(event: Event) {
	if (!event.locals.user) error(401, 'Sign in first');
	return event.locals.user;
}

/**
 * Every admin load and form action calls this first. Actions are POST endpoints, so they must not
 * rely on the hook alone (as in msvens/cv).
 */
export function requireAdmin(event: Event) {
	const user = requireUser(event);
	if (!event.locals.isAdmin) error(403, 'Forbidden');
	return user;
}
