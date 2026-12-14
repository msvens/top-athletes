import { describe, expect, it, vi } from 'vitest';
import {
	authorizeUrl,
	ConnectError,
	exchangeCode,
	GMAIL_SEND_SCOPE,
	idTokenEmail
} from './gmailConnect';

const client = { clientId: 'cid', clientSecret: 'secret' };
const idToken = (claims: object) =>
	['h', Buffer.from(JSON.stringify(claims)).toString('base64url'), 's'].join('.');

describe('authorizeUrl', () => {
	it("returns to the service's own callback and asks for a refresh token", () => {
		const url = new URL(authorizeUrl(client, 'https://site.test', 'st'));
		const q = url.searchParams;
		expect(q.get('redirect_uri')).toBe('https://site.test/admin/gmail/callback');
		expect(q.get('scope')).toBe(`openid email ${GMAIL_SEND_SCOPE}`);
		expect([q.get('access_type'), q.get('prompt'), q.get('state')]).toEqual([
			'offline',
			'consent',
			'st'
		]);
	});
});

describe('idTokenEmail', () => {
	it('reads a verified email, nothing else', () => {
		expect(idTokenEmail(idToken({ email: 'a@gmail.com', email_verified: true }))).toBe(
			'a@gmail.com'
		);
		expect(idTokenEmail(idToken({ email: 'a@gmail.com', email_verified: false }))).toBeNull();
		expect(idTokenEmail('garbage')).toBeNull();
	});
});

describe('exchangeCode', () => {
	const answer = (body: object) => vi.fn(async () => Response.json(body));

	it('returns the refresh token and the address', async () => {
		const fetchFn = answer({
			refresh_token: 'rt',
			scope: `openid ${GMAIL_SEND_SCOPE} email`,
			id_token: idToken({ email: 'sender@gmail.com', email_verified: true })
		});
		await expect(exchangeCode(client, 'https://site.test', 'code', fetchFn)).resolves.toEqual({
			email: 'sender@gmail.com',
			refreshToken: 'rt'
		});
		const body = String(
			(fetchFn.mock.calls[0] as unknown[])[1] &&
				((fetchFn.mock.calls[0] as unknown[])[1] as RequestInit).body
		);
		expect(body).toContain('redirect_uri=https%3A%2F%2Fsite.test%2Fadmin%2Fgmail%2Fcallback');
	});

	it('refuses when sending was not granted (the box left unticked)', async () => {
		const fetchFn = answer({
			refresh_token: 'rt',
			scope: 'openid email',
			id_token: idToken({ email: 'sender@gmail.com' })
		});
		await expect(exchangeCode(client, 'https://site.test', 'code', fetchFn)).rejects.toThrow(
			ConnectError
		);
	});
});
