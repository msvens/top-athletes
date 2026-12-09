import { redirect } from '@sveltejs/kit';

// Athlete pages moved to /ranking/<slug> with the ranking (2026-12); old links land there.
export function load({ params, url }) {
	redirect(308, `/ranking/${params.slug}${url.search}`);
}
