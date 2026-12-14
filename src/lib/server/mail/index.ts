/**
 * The site's outgoing mail: through the connected Gmail sender (/admin/mail), else the server log,
 * which is how development works and how codes stay recoverable before a sender is connected.
 */
import { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET } from '$app/env/private';
import { consoleSender, gmailSender, type MailSender } from './sender';
import { loadSender } from './senderStore';

// One Gmail sender per refresh token, so its access token is reused between messages.
let current: { refreshToken: string; sender: MailSender } | undefined;

export const mail: MailSender = {
	async send(message) {
		const connected = await loadSender();
		if (!connected) {
			console.warn('[mail] No Gmail sender connected (/admin/mail); writing to the log instead.');
			return consoleSender.send(message);
		}
		if (current?.refreshToken !== connected.refreshToken) {
			current = {
				refreshToken: connected.refreshToken,
				sender: gmailSender({
					sender: `Top Athletes <${connected.email}>`,
					clientId: GOOGLE_CLIENT_ID,
					clientSecret: GOOGLE_CLIENT_SECRET,
					refreshToken: connected.refreshToken
				})
			};
		}
		return current.sender.send(message);
	}
};
