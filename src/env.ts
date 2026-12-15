import { defineEnvVars } from '@sveltejs/kit/env';
import { z } from 'zod/v4';

// Every environment variable the server reads. SvelteKit validates them when the app builds and
// when it boots, and generates the types for `$app/env/private` from this file alone.
// ORIGIN and PORT are not listed: adapter-node reads those from process.env itself.
// .env.example says where each value comes from.
export const variables = defineEnvVars({
	DATABASE_URL: { schema: z.url(), description: 'Postgres connection string' },
	BETTER_AUTH_SECRET: {
		schema: z.string().min(32),
		description: 'Signs sessions and cookies (openssl rand -base64 32)'
	},
	BETTER_AUTH_URL: {
		schema: z.url(),
		description:
			'The origin the app is opened on (e.g. https://example.org), used to build the OAuth callback URLs'
	},
	GOOGLE_CLIENT_ID: {
		description: 'Google OAuth client ID (sign-in, and connecting the Gmail sender in /admin/mail)'
	},
	GOOGLE_CLIENT_SECRET: { description: 'Google OAuth client secret' },
	EMAIL_SIGNIN: {
		public: true,
		schema: z
			.enum(['on', 'off'])
			.optional()
			.transform((v) => v === 'on'),
		description:
			"Offer sign-in with an emailed code: 'on' or 'off' (default). Keep it off while the Google app is in Testing: the Gmail sender's token (gmail.send) expires after 7 days there. Google sign-in works meanwhile."
	},
	ADMIN_GOOGLE_ID: {
		schema: z.string().regex(/^\d+$/, 'numeric Google account ID'),
		description:
			'The only account allowed into /admin: its Google account ID (pnpm admin:google-id <email>)'
	}
});
