/**
 * Who is signed in, for the navbar and the pages that need it. State and actions only: the root
 * layout calls `load()` once, and pages call `load()` again after signing in or out.
 */
import { authClient } from '$lib/auth/client';

export interface SessionUser {
	id: string;
	name: string;
	email: string;
}

let user = $state<SessionUser | null>(null);
let loaded = $state(false);

export const session = {
	get user(): SessionUser | null {
		return user;
	},
	/** False until the first `load()` has answered, so pages don't flash "signed out". */
	get loaded(): boolean {
		return loaded;
	},
	async load() {
		const { data } = await authClient.getSession();
		user = data?.user ? { id: data.user.id, name: data.user.name, email: data.user.email } : null;
		loaded = true;
	},
	async signOut() {
		await authClient.signOut();
		user = null;
	},
	/** After the account was deleted on the server: its sessions are gone, clear the cookie. */
	async forget() {
		await authClient.signOut().catch(() => undefined);
		user = null;
	}
};
