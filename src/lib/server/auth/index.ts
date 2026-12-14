import type { Handle } from '@sveltejs/kit';
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { admin, emailOTP } from 'better-auth/plugins';
import { svelteKitHandler, sveltekitCookies } from 'better-auth/svelte-kit';
import { building } from '$app/env';
import {
	BETTER_AUTH_SECRET,
	BETTER_AUTH_URL,
	GOOGLE_CLIENT_ID,
	GOOGLE_CLIENT_SECRET
} from '$app/env/private';
import { getRequestEvent } from '$app/server';
import { db } from '$lib/server/db/client';
import * as schema from '$lib/server/db/schema';
import { mail } from '$lib/server/mail';
import { signInCodeMessage } from '$lib/server/mail/signInCode';
import { isAdminUser } from './admin';

/** How long an emailed sign-in code is valid. */
export const CODE_MINUTES = 10;

/**
 * Sign-in for visitors: Google, or a one-time code by email (which creates the account). Users,
 * sessions and accounts live in Postgres, unlike msvens/cv's stateless single-admin sign-in,
 * because a user here owns feedback and can be banned or deleted.
 */
export const auth = betterAuth({
	baseURL: BETTER_AUTH_URL,
	secret: BETTER_AUTH_SECRET,
	telemetry: { enabled: false },
	database: drizzleAdapter(db, { provider: 'pg', schema }),
	socialProviders: {
		google: {
			clientId: GOOGLE_CLIENT_ID,
			clientSecret: GOOGLE_CLIENT_SECRET,
			prompt: 'select_account',
			// Sign-in asks for name and email only (openid, email, profile). Without this, Google adds
			// any scope the account granted this client before: the sender account's sign-in would
			// carry gmail.send from connecting it in /admin/mail.
			includeGrantedScopes: false
		}
	},
	// Names and emails come from Google or the code sign-in only; nothing else may change them.
	disabledPaths: ['/update-user', '/change-email'],
	rateLimit: {
		enabled: true,
		storage: 'database',
		customRules: {
			// Each request sends an email: a few per minute per address of the requester.
			'/email-otp/send-verification-otp': { window: 60, max: 3 },
			'/sign-in/email-otp': { window: 60, max: 10 }
		}
	},
	advanced: {
		// nginx sets X-Real-IP to the connecting address, replacing anything the client sent
		// (DEPLOY.md); X-Forwarded-For can carry client-supplied values.
		ipAddress: { ipAddressHeaders: ['x-real-ip'] }
	},
	plugins: [
		emailOTP({
			otpLength: 6,
			expiresIn: CODE_MINUTES * 60,
			allowedAttempts: 3,
			storeOTP: 'hashed',
			// Awaited, so a failed send reaches the sign-in page instead of a code that never
			// arrives. Sign-up is open, so the timing reveals nothing about who has an account.
			async sendVerificationOTP({ email, otp }) {
				await mail.send(signInCodeMessage(email, otp, CODE_MINUTES));
			}
		}),
		// Only for its ban enforcement: a banned user can't create a session. Its own endpoints
		// need the `admin` role, which nobody has; moderation goes through $lib/server/users.
		admin(),
		// Lets sign-in/sign-out from server code set their cookies; must be last.
		sveltekitCookies(getRequestEvent)
	]
});

/** Serves /api/auth/* and puts the current user (if any) on `locals`. */
export const authHandle: Handle = async ({ event, resolve }) => {
	const session = building ? null : await auth.api.getSession({ headers: event.request.headers });
	event.locals.user = session?.user ?? null;
	event.locals.session = session?.session ?? null;
	event.locals.isAdmin = session ? await isAdminUser(session.user.id) : false;
	return svelteKitHandler({ event, resolve, auth, building });
};
