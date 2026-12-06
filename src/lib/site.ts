/**
 * The public address of the site. The sitemap, canonical links and social previews need
 * absolute URLs; change it here if the site moves.
 */
export const SITE_URL = 'https://athletes.msvens.com';

export const absolute = (path: string) => new URL(path, SITE_URL).href;
