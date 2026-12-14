import { redirect } from '@sveltejs/kit';
import { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET } from '$app/env/private';
import { requireAdmin } from '$lib/server/auth/require';
import { ConnectError, exchangeCode, STATE_COOKIE } from '$lib/server/mail/gmailConnect';
import { saveSender } from '$lib/server/mail/senderStore';
import type { RequestHandler } from './$types';

/** Google sends the admin back here; the refresh token is stored and the admin goes to the page. */
export const GET: RequestHandler = async (event) => {
	requireAdmin(event);
	const { url, cookies } = event;
	const expected = cookies.get(STATE_COOKIE);
	cookies.delete(STATE_COOKIE, { path: '/admin/gmail' });

	const code = url.searchParams.get('code');
	let problem: string | null = null;
	if (url.searchParams.get('error')) problem = 'denied';
	else if (!code || !expected || url.searchParams.get('state') !== expected) problem = 'state';
	else {
		try {
			const client = { clientId: GOOGLE_CLIENT_ID, clientSecret: GOOGLE_CLIENT_SECRET };
			const { email, refreshToken } = await exchangeCode(client, url.origin, code);
			await saveSender(email, refreshToken);
		} catch (err) {
			if (!(err instanceof ConnectError)) throw err;
			console.error(`[mail] Connecting the Gmail sender failed: ${err.message}`);
			problem = 'failed';
		}
	}
	// The outcome is shown once on the admin page, then dropped from the address.
	redirect(303, problem ? `/admin/mail?problem=${problem}` : '/admin/mail?connected');
};
