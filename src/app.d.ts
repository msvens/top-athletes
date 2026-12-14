// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
import type { auth } from '$lib/server/auth';

type AuthSession = typeof auth.$Infer.Session;

declare global {
	/** Number of athletes in data/athletes/ at build time (vite.config.ts). */
	const __ATHLETE_COUNT__: number;

	namespace App {
		// interface Error {}
		interface Locals {
			/** The signed-in user, from the session cookie (null when signed out). */
			user: AuthSession['user'] | null;
			session: AuthSession['session'] | null;
			/** The user is the configured admin (ADMIN_GOOGLE_ID); see $lib/server/auth/admin.ts. */
			isAdmin: boolean;
		}
		// interface PageData {}
		// interface PageState {}
		// interface Platform {}
	}
}

export {};
