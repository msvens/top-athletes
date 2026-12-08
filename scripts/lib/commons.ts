/**
 * Wikimedia Commons image facts for `pnpm data:enrich`: where to download a file, who made it and
 * under which licence. Parsing and crop geometry are pure; `getImageInfo` does the request.
 */
import { getJson } from './wikidata';

const COMMONS_API = 'https://commons.wikimedia.org/w/api.php';

export interface ImageInfo {
	file: string;
	/** A ≤1280px rendition to download (originals can be tens of megabytes). */
	downloadUrl: string;
	page: string;
	author: string;
	authorUrl: string | null;
	license: string;
	licenseUrl: string | null;
	/** Free to reuse on the site with attribution (CC BY/BY-SA, CC0, public domain, GFDL). */
	free: boolean;
}

/** Plain text from Commons' HTML metadata, with common entities decoded and whitespace collapsed. */
export function stripHtml(html: string): string {
	return html
		.replace(/<[^>]*>/g, ' ')
		.replace(/&amp;/g, '&')
		.replace(/&quot;/g, '"')
		.replace(/&#0?39;|&apos;/g, "'")
		.replace(/&lt;/g, '<')
		.replace(/&gt;/g, '>')
		.replace(/&nbsp;/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();
}

/** "Unknown author Unknown author" → "Unknown author": Commons HTML often repeats a name. */
export function dedupeRepeat(text: string): string {
	const words = text.split(' ');
	const half = words.length / 2;
	if (Number.isInteger(half) && words.slice(0, half).join(' ') === words.slice(half).join(' ')) {
		return words.slice(0, half).join(' ');
	}
	return text.replace(/^(.+?) \1(?= \(|$)/, '$1');
}

/** The first link in an HTML fragment, made absolute. */
export function firstHref(html: string): string | null {
	const href = html.match(/href="([^"]+)"/)?.[1];
	if (!href) return null;
	return href.startsWith('//')
		? `https:${href}`
		: href.startsWith('/')
			? `https://commons.wikimedia.org${href}`
			: href;
}

/**
 * Free licences Commons uses, by their short name. Besides Creative Commons, public domain and
 * GFDL: "No restrictions" (Flickr Commons archives such as the Dutch Nationaal Archief),
 * "Copyrighted free use", plain "Attribution", and government open licences (UK OGL, India GODL).
 * All allow reuse with attribution, which the credits page gives.
 */
const FREE_LICENSE =
	/^(cc[ -]by(-sa)?(?![ -]?n[cd])\b|cc0|cc-zero|public domain|pd\b|gfdl|no restrictions$|copyrighted free use$|attribution$|ogl\b|godl\b)/i;

interface ImageInfoResponse {
	query?: {
		pages: Record<
			string,
			{
				missing?: string;
				imageinfo?: {
					thumburl?: string;
					url: string;
					descriptionurl: string;
					extmetadata?: Record<string, { value: string }>;
				}[];
			}
		>;
	};
}

export function parseImageInfo(file: string, res: ImageInfoResponse): ImageInfo | null {
	const page = Object.values(res.query?.pages ?? {})[0];
	const info = page?.imageinfo?.[0];
	if (!info || page.missing !== undefined) return null;
	const meta = info.extmetadata ?? {};
	const value = (k: string) => meta[k]?.value ?? '';
	const license = stripHtml(value('LicenseShortName')) || 'unknown';
	const artist = value('Artist');
	return {
		file,
		// Commons appends tracking parameters; the bare URL serves the same file.
		downloadUrl: (info.thumburl ?? info.url).split('?')[0],
		page: info.descriptionurl,
		author: dedupeRepeat(stripHtml(artist)) || 'Unknown',
		authorUrl: firstHref(artist),
		license,
		licenseUrl: value('LicenseUrl') || null,
		free: !('NonFree' in meta) && (FREE_LICENSE.test(license) || value('Copyrighted') === 'False')
	};
}

export async function getImageInfo(file: string): Promise<ImageInfo | null> {
	const params = new URLSearchParams({
		action: 'query',
		format: 'json',
		prop: 'imageinfo',
		iiprop: 'url|extmetadata',
		iiurlwidth: '1280',
		titles: `File:${file}`
	});
	return parseImageInfo(file, await getJson<ImageInfoResponse>(`${COMMONS_API}?${params}`));
}

export interface Region {
	left: number;
	top: number;
	width: number;
	height: number;
}

/**
 * The largest region with the given aspect ratio (width/height), shrunk by `focus.zoom` (default
 * 1), centred as close as possible to the focal point (x, y as fractions of the image), staying
 * inside the image.
 */
export function focalRegion(
	imgWidth: number,
	imgHeight: number,
	focus: { x: number; y: number; zoom?: number },
	aspect: number
): Region {
	let width = imgWidth;
	let height = width / aspect;
	if (height > imgHeight) {
		height = imgHeight;
		width = height * aspect;
	}
	const zoom = focus.zoom ?? 1;
	width = Math.round(width / zoom);
	height = Math.round(height / zoom);
	const clamp = (v: number, max: number) => Math.min(Math.max(0, v), max);
	return {
		left: clamp(Math.round(focus.x * imgWidth - width / 2), imgWidth - width),
		top: clamp(Math.round(focus.y * imgHeight - height / 2), imgHeight - height),
		width,
		height
	};
}
