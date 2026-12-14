/**
 * Sending mail. One small interface so the transport is one file: the Gmail API in production
 * (as msvens/mphotos does), the server log in dev.
 */
import { buildMime, toGmailRaw, type Mail } from './mime';

export type Message = Omit<Mail, 'from'>;

export interface MailSender {
	send(message: Message): Promise<void>;
}

/** Dev: no Google account needed; the message (and so the sign-in code) goes to the log. */
export const consoleSender: MailSender = {
	async send({ to, subject, text }) {
		console.log(`[mail] to ${to}: ${subject}\n${text}`);
	}
};

export interface GmailConfig {
	sender: string;
	clientId: string;
	clientSecret: string;
	refreshToken: string;
}

/** Raised when Google refuses: the message says what to do about it. */
export class MailError extends Error {}

/**
 * Sends as `sender` through the Gmail API (scope gmail.send). The refresh token comes from
 * connecting the sender in /admin/mail; access tokens are fetched from it and reused until shortly
 * before they expire. Plain fetch, no Google SDK.
 */
export function gmailSender(config: GmailConfig, fetchFn: typeof fetch = fetch): MailSender {
	let cached: { token: string; expiresAt: number } | undefined;

	async function accessToken(): Promise<string> {
		if (cached && cached.expiresAt > Date.now()) return cached.token;
		const res = await fetchFn('https://oauth2.googleapis.com/token', {
			method: 'POST',
			headers: { 'content-type': 'application/x-www-form-urlencoded' },
			body: new URLSearchParams({
				client_id: config.clientId,
				client_secret: config.clientSecret,
				refresh_token: config.refreshToken,
				grant_type: 'refresh_token'
			})
		});
		if (!res.ok) {
			throw new MailError(
				`Google refused the Gmail refresh token (${res.status} ${await res.text()}). ` +
					'Reconnect the sender in /admin/mail.'
			);
		}
		const body = (await res.json()) as { access_token: string; expires_in: number };
		// A minute's margin, so a token never expires between this check and the send.
		cached = { token: body.access_token, expiresAt: Date.now() + (body.expires_in - 60) * 1000 };
		return cached.token;
	}

	return {
		async send(message) {
			const raw = toGmailRaw(buildMime({ from: config.sender, ...message }));
			const res = await fetchFn('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
				method: 'POST',
				headers: {
					authorization: `Bearer ${await accessToken()}`,
					'content-type': 'application/json'
				},
				body: JSON.stringify({ raw })
			});
			if (!res.ok)
				throw new MailError(`Gmail refused the message (${res.status} ${await res.text()})`);
		}
	};
}
