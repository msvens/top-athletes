// A client-only SPA, like msvens/chess: the build is one shell (`index.html`, served for every
// path) and pages fetch their data from /data/ at runtime. Language and theme are preferences
// in localStorage, never part of the URL.
export const ssr = false;
export const prerender = false;
