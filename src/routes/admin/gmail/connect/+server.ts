import { redirect } from '@sveltejs/kit';
import { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET } from '$app/env/private';
import { requireAdmin } from '$lib/server/auth/require';
import { authorizeUrl, STATE_COOKIE } from '$lib/server/mail/gmailConnect';
import type { RequestHandler } from './$types';

/** Starts connecting the Gmail sender: off to Google, back at /admin/gmail/callback. */
export const GET: RequestHandler = (event) => {
	requireAdmin(event);
	const state = crypto.randomUUID();
	event.cookies.set(STATE_COOKIE, state, {
		path: '/admin/gmail',
		httpOnly: true,
		sameSite: 'lax',
		maxAge: 10 * 60
	});
	const client = { clientId: GOOGLE_CLIENT_ID, clientSecret: GOOGLE_CLIENT_SECRET };
	redirect(303, authorizeUrl(client, event.url.origin, state));
};
