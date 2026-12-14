/**
 * Connecting the Gmail sender, the way msvens/mphotos does it: the admin clicks Connect in
 * /admin/mail, signs in as the sender account at Google, and Google sends the browser back to this
 * service's own `/admin/gmail/callback`, which stores the refresh token. Pure functions with an
 * injectable fetch, so they are tested without Google.
 */
export const GMAIL_SEND_SCOPE = 'https://www.googleapis.com/auth/gmail.send';
export const CALLBACK_PATH = '/admin/gmail/callback';
/** Ties Google's answer to the connect click that asked for it (CSRF). */
export const STATE_COOKIE = 'gmail_connect_state';

export interface GoogleClient {
	clientId: string;
	clientSecret: string;
}

/** Where to send the admin: Google's consent page for sending mail (and the address, to show). */
export function authorizeUrl(client: GoogleClient, origin: string, state: string): string {
	const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
	url.search = new URLSearchParams({
		client_id: client.clientId,
		redirect_uri: origin + CALLBACK_PATH,
		response_type: 'code',
		// gmail.send can't read the address it sends as, so `email` is asked for to show it.
		scope: `openid email ${GMAIL_SEND_SCOPE}`,
		// Offline + consent: Google only hands out a refresh token this way.
		access_type: 'offline',
		prompt: 'consent',
		state
	}).toString();
	return url.toString();
}

export class ConnectError extends Error {}

/** Exchanges the callback's code for the refresh token and the account's address. */
export async function exchangeCode(
	client: GoogleClient,
	origin: string,
	code: string,
	fetchFn: typeof fetch = fetch
): Promise<{ email: string; refreshToken: string }> {
	const res = await fetchFn('https://oauth2.googleapis.com/token', {
		method: 'POST',
		headers: { 'content-type': 'application/x-www-form-urlencoded' },
		body: new URLSearchParams({
			code,
			client_id: client.clientId,
			client_secret: client.clientSecret,
			redirect_uri: origin + CALLBACK_PATH,
			grant_type: 'authorization_code'
		})
	});
	if (!res.ok)
		throw new ConnectError(`Google refused the code (${res.status} ${await res.text()})`);
	const body = (await res.json()) as { refresh_token?: string; id_token?: string; scope?: string };
	if (!body.scope?.split(' ').includes(GMAIL_SEND_SCOPE))
		throw new ConnectError('Permission to send mail was not granted');
	if (!body.refresh_token) throw new ConnectError('Google returned no refresh token');
	const email = body.id_token ? idTokenEmail(body.id_token) : null;
	if (!email) throw new ConnectError("Google didn't say which address was connected");
	return { email, refreshToken: body.refresh_token };
}

/**
 * The `email` claim of an ID token. Its signature isn't checked: it came straight from Google's
 * token endpoint over TLS, in answer to our own request, which is what OpenID Connect allows.
 */
export function idTokenEmail(idToken: string): string | null {
	try {
		const payload = JSON.parse(Buffer.from(idToken.split('.')[1], 'base64url').toString('utf8'));
		return typeof payload.email === 'string' && payload.email_verified !== false
			? payload.email
			: null;
	} catch {
		return null;
	}
}

/** Best effort: tells Google the token is no longer used (disconnect). */
export async function revokeToken(token: string, fetchFn: typeof fetch = fetch): Promise<void> {
	await fetchFn('https://oauth2.googleapis.com/revoke', {
		method: 'POST',
		headers: { 'content-type': 'application/x-www-form-urlencoded' },
		body: new URLSearchParams({ token })
	}).catch(() => undefined);
}
