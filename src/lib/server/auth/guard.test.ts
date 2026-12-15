import { describe, expect, it } from 'vitest';
import { checkRequest, codeSignInClosed, type RequestFacts } from './guard';

const OWN = 'https://site.test';
const facts = (f: Partial<RequestFacts>): RequestFacts => ({
	method: 'GET',
	path: '/',
	origin: null,
	ownOrigin: OWN,
	signedIn: false,
	banned: false,
	isAdmin: false,
	...f
});

describe('checkRequest', () => {
	it('lets anyone read the public pages, cacheable when signed out', () => {
		expect(checkRequest(facts({ path: '/ranking' }))).toEqual({ allow: true, noStore: false });
	});

	it('marks everything sent to a signed-in visitor private', () => {
		expect(checkRequest(facts({ path: '/ranking', signedIn: true }))).toEqual({
			allow: true,
			noStore: true
		});
	});

	it("leaves Better Auth's own endpoints to Better Auth", () => {
		expect(checkRequest(facts({ method: 'POST', path: '/api/auth/sign-in/social' }))).toMatchObject(
			{
				allow: true
			}
		);
	});

	describe('/admin', () => {
		it('sends a signed-out visitor to sign in', () => {
			expect(checkRequest(facts({ path: '/admin/feedback' }))).toEqual({
				allow: false,
				redirect: '/signin'
			});
		});

		it('refuses a signed-in user who is not the admin', () => {
			expect(checkRequest(facts({ path: '/admin', signedIn: true }))).toMatchObject({
				allow: false,
				status: 403
			});
		});

		it('lets the admin in', () => {
			expect(
				checkRequest(facts({ path: '/admin/users', signedIn: true, isAdmin: true }))
			).toMatchObject({ allow: true, noStore: true });
		});

		it('refuses an admin form post from another site', () => {
			const post = { method: 'POST', path: '/admin/users', signedIn: true, isAdmin: true };
			expect(checkRequest(facts({ ...post, origin: 'https://evil.test' }))).toMatchObject({
				status: 403
			});
			expect(checkRequest(facts({ ...post, origin: OWN }))).toMatchObject({ allow: true });
		});
	});

	describe('/api', () => {
		const write = { method: 'POST', path: '/api/feedback', origin: OWN };

		it('needs a signed-in user', () => {
			expect(checkRequest(facts(write))).toMatchObject({ status: 401 });
			expect(checkRequest(facts({ path: '/api/feedback' }))).toMatchObject({ status: 401 });
		});

		it('refuses writes without a matching Origin', () => {
			expect(checkRequest(facts({ ...write, signedIn: true, origin: null }))).toMatchObject({
				status: 403
			});
			expect(
				checkRequest(facts({ ...write, signedIn: true, origin: 'https://evil.test' }))
			).toMatchObject({ status: 403 });
		});

		it('blocks writes from a banned user', () => {
			expect(checkRequest(facts({ ...write, signedIn: true, banned: true }))).toMatchObject({
				status: 403
			});
		});

		it('lets anyone read /api/public, but not write there', () => {
			expect(checkRequest(facts({ path: '/api/public/votes/x' }))).toEqual({
				allow: true,
				noStore: false
			});
			expect(
				checkRequest(facts({ method: 'POST', path: '/api/public/votes/x', origin: OWN }))
			).toMatchObject({ status: 401 });
		});

		it('lets a signed-in user write', () => {
			expect(checkRequest(facts({ ...write, signedIn: true }))).toEqual({
				allow: true,
				noStore: true
			});
		});
	});
});

describe('codeSignInClosed', () => {
	it('closes the code endpoints while code sign-in is off, and only those', () => {
		expect(codeSignInClosed('/api/auth/email-otp/send-verification-otp', false)).toBe(true);
		expect(codeSignInClosed('/api/auth/sign-in/email-otp', false)).toBe(true);
		expect(codeSignInClosed('/api/auth/sign-in/social', false)).toBe(false);
		expect(codeSignInClosed('/api/auth/email-otp/send-verification-otp', true)).toBe(false);
	});
});
