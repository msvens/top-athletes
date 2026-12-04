// Every page is prerendered to static HTML.
export const prerender = true;

// Pages are written as `<path>/index.html`, which any static server (nginx included) serves
// for `<path>/` without extra rewrite rules.
export const trailingSlash = 'always';
