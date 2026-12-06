/**
 * sitemap.xml, prerendered at build time like every other page (there is no server at
 * runtime). Each page is listed once per language, with its language alternates.
 */
import { LANGUAGES } from '$lib/i18n';
import { athletes, sports } from '$lib/server/data';
import { absolute } from '$lib/site';

export const prerender = true;

export function GET() {
	const paths = [
		'',
		'method/',
		'sports/',
		'credits/',
		...sports.map((s) => `sports/${s.id}/`),
		...athletes.map((a) => `athletes/${a.slug}/`)
	];
	const urls = paths.flatMap((p) =>
		LANGUAGES.map(
			(lang) =>
				`<url><loc>${absolute(`/${lang}/${p}`)}</loc>${LANGUAGES.map(
					(l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${absolute(`/${l}/${p}`)}"/>`
				).join('')}</url>`
		)
	);
	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`;
	return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
}
