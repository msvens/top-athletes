import { error, json } from '@sveltejs/kit';
import { talkLabel } from '$lib/model/feedback';
import { reasonsFor, slugInput, voteTotals } from '$lib/server/votes';
import type { RequestHandler } from './$types';

/**
 * What anyone may see of an athlete's votes: the talk label and the reasons, without names. No
 * counts per direction (those are the admin's).
 */
export const GET: RequestHandler = async ({ params, setHeaders }) => {
	const slug = slugInput.safeParse(params.slug);
	if (!slug.success) error(400, 'Invalid athlete');
	const [totals, reasons] = await Promise.all([voteTotals(slug.data), reasonsFor(slug.data)]);
	// Not cacheable: right after a vote the visitor must see it counted and their reason listed.
	setHeaders({ 'cache-control': 'no-store' });
	return json({ label: talkLabel(totals), count: totals.higher + totals.lower, reasons });
};
