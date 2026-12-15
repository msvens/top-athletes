/**
 * Who may reach what, as a pure function of the request's facts (the shape of msvens/mreviewer's
 * `checkRequest`): hooks.server.ts only turns the verdict into a response, and every rule is
 * tested without a server.
 */
export interface RequestFacts {
	method: string;
	path: string;
	/** The request's Origin header, if any. */
	origin: string | null;
	/** This server's own origin. */
	ownOrigin: string;
	signedIn: boolean;
	banned: boolean;
	isAdmin: boolean;
}

export type Verdict =
	| { allow: true; noStore: boolean }
	| { allow: false; redirect: string }
	| { allow: false; status: number; message: string };

export const SIGN_IN_PATH = '/signin';

const under = (path: string, prefix: string) => path === prefix || path.startsWith(prefix + '/');
const READS = new Set(['GET', 'HEAD', 'OPTIONS']);

export function checkRequest(f: RequestFacts): Verdict {
	// Better Auth serves its own endpoints and checks their origins itself.
	if (under(f.path, '/api/auth')) return { allow: true, noStore: true };

	const writes = !READS.has(f.method);
	// A cross-site form or script must not act with the visitor's cookie.
	if (writes && (under(f.path, '/api') || under(f.path, '/admin')) && f.origin !== f.ownOrigin)
		return { allow: false, status: 403, message: 'Cross-site request refused' };

	if (under(f.path, '/admin')) {
		if (!f.signedIn) return { allow: false, redirect: SIGN_IN_PATH };
		if (!f.isAdmin) return { allow: false, status: 403, message: 'Forbidden' };
	}

	// Public reads (e.g. an athlete's talk label) need no session; writing there is never public.
	if (under(f.path, '/api/public') && READS.has(f.method))
		return { allow: true, noStore: f.signedIn };

	// Every other /api route belongs to a signed-in user; a banned one can't write.
	if (under(f.path, '/api')) {
		if (!f.signedIn) return { allow: false, status: 401, message: 'Sign in first' };
		if (f.banned && writes) return { allow: false, status: 403, message: 'Account blocked' };
	}

	// Anything sent to a signed-in visitor may carry private data, so no shared cache may keep it.
	return { allow: true, noStore: f.signedIn };
}

/**
 * The code sign-in endpoints, while EMAIL_SIGNIN is off: they must not exist, whatever calls them.
 * Checked before Better Auth's handler, which answers /api/auth/* itself (checkRequest never sees
 * those requests).
 */
export function codeSignInClosed(path: string, emailSignIn: boolean): boolean {
	return (
		!emailSignIn &&
		(under(path, '/api/auth/email-otp') || under(path, '/api/auth/sign-in/email-otp'))
	);
}
