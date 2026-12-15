import { error, json } from '@sveltejs/kit';
import { talkLabel } from '$lib/model/feedback';
import { slugInput, voteTotals } from '$lib/server/votes';
import type { RequestHandler } from './$types';

/** The athlete's public talk label: no counts per direction, no reasons (those need sign-in). */
export const GET: RequestHandler = async ({ params, setHeaders }) => {
	const slug = slugInput.safeParse(params.slug);
	if (!slug.success) error(400, 'Invalid athlete');
	const totals = await voteTotals(slug.data);
	setHeaders({ 'cache-control': 'public, max-age=60' });
	return json({ label: talkLabel(totals), count: totals.higher + totals.lower });
};
