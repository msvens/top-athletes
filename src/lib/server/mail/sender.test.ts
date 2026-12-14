import { describe, expect, it, vi } from 'vitest';
import { gmailSender, MailError } from './sender';

const config = {
	sender: 'Site <s@example.com>',
	clientId: 'id',
	clientSecret: 'secret',
	refreshToken: 'rt'
};
const message = { to: 'a@example.com', subject: 'Hi', text: 'x', html: '<p>x</p>' };

function fakeFetch(responses: Response[]) {
	return vi.fn(async () => responses.shift() ?? new Response('unexpected', { status: 500 }));
}

describe('gmailSender', () => {
	it('fetches an access token once and reuses it', async () => {
		const fetchFn = fakeFetch([
			Response.json({ access_token: 'at', expires_in: 3600 }),
			new Response('{}'),
			new Response('{}')
		]);
		const sender = gmailSender(config, fetchFn);
		await sender.send(message);
		await sender.send(message);
		const urls = fetchFn.mock.calls.map((c) => String((c as unknown[])[0]));
		expect(urls.filter((u) => u.includes('oauth2'))).toHaveLength(1);
		expect(urls.filter((u) => u.includes('messages/send'))).toHaveLength(2);
	});

	it('says how to fix a refused refresh token', async () => {
		const sender = gmailSender(config, fakeFetch([new Response('invalid_grant', { status: 400 })]));
		await expect(sender.send(message)).rejects.toThrow(MailError);
		await expect(
			gmailSender(config, fakeFetch([new Response('invalid_grant', { status: 400 })])).send(message)
		).rejects.toThrow(/\/admin\/mail/);
	});
});
