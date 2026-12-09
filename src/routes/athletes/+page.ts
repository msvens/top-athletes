import { redirect } from '@sveltejs/kit';

// The ranking moved to /ranking (2026-12). Old links, shared settings links included
// (`/athletes?c=30`), land there with their query; athlete pages stay at /athletes/<slug>.
export function load({ url }) {
	redirect(308, `/ranking${url.search}`);
}
