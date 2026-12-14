/**
 * Better Auth in the browser. The pages are a client-side SPA, so sign-in, sign-out and the
 * session go through these calls to /api/auth/* (same origin) rather than form actions.
 */
import { emailOTPClient } from 'better-auth/client/plugins';
import { createAuthClient } from 'better-auth/svelte';

export const authClient = createAuthClient({ plugins: [emailOTPClient()] });
