import type { Handle } from '@sveltejs/kit';
import { DEFAULT_LANGUAGE, isLanguage } from '$lib/i18n';

// Runs at prerender time: sets <html lang> from the URL's language segment, so each
// prerendered page declares its own language. Non-localized pages (`/`) get the default.
export const handle: Handle = ({ event, resolve }) => {
	const lang = isLanguage(event.params.lang) ? event.params.lang : DEFAULT_LANGUAGE;
	return resolve(event, {
		transformPageChunk: ({ html }) => html.replace('%lang%', lang)
	});
};
