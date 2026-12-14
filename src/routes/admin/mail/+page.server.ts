import { fail } from '@sveltejs/kit';
import { requireAdmin } from '$lib/server/auth/require';
import { mail } from '$lib/server/mail';
import { revokeToken } from '$lib/server/mail/gmailConnect';
import { MailError } from '$lib/server/mail/sender';
import { loadSender, removeSender, senderStatus } from '$lib/server/mail/senderStore';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	requireAdmin(event);
	return { sender: await senderStatus() };
};

export const actions: Actions = {
	disconnect: async (event) => {
		requireAdmin(event);
		const sender = await loadSender();
		await removeSender();
		if (sender) await revokeToken(sender.refreshToken);
		return { ok: true };
	},
	/** A test message to the admin's own address, to see the sender works end to end. */
	test: async (event) => {
		const user = requireAdmin(event);
		try {
			await mail.send({
				to: user.email,
				subject: 'Top Athletes: test / test',
				text: 'Sending works. / Utskicket fungerar.',
				html: '<p>Sending works. / Utskicket fungerar.</p>'
			});
		} catch (err) {
			if (err instanceof MailError) return fail(400, { error: err.message });
			throw err;
		}
		return { sent: user.email };
	}
};
