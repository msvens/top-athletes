import { redirect } from '@sveltejs/kit';

// The ranking is the athletes section; `/` has no page of its own.
export function load() {
	redirect(307, '/athletes');
}
