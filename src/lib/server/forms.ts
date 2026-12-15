/**
 * Form-action helpers: parse a form with zod, and map known domain errors to a 400 the page can
 * show, rethrowing anything else (as msvens/mreviewer's actions do).
 */
import { fail } from '@sveltejs/kit';
import type { z } from 'zod';
import { FeedbackError } from './feedback';
import { UserError } from './users';
import { VoteError } from './votes';

export async function parseForm<T extends z.ZodType>(request: Request, schema: T) {
	const parsed = schema.safeParse(Object.fromEntries(await request.formData()));
	return parsed.success ? parsed.data : null;
}

export async function run(action: () => Promise<unknown>) {
	try {
		await action();
		return { ok: true };
	} catch (err) {
		if (err instanceof FeedbackError || err instanceof UserError || err instanceof VoteError)
			return fail(400, { error: err.message });
		throw err;
	}
}
