import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vitest/config';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { svelteTesting } from '@testing-library/svelte/vite';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// The size of the list, counted from the same files `pnpm data:export` reads, so the "Top 500"
// label always matches the data a build serves (see $lib/model/listSize.ts).
const athleteCount = readdirSync(fileURLToPath(new URL('./data/athletes', import.meta.url))).filter(
	(f) => f.endsWith('.json')
).length;

export default defineConfig({
	define: { __ATHLETE_COUNT__: JSON.stringify(athleteCount) },
	plugins: [
		tailwindcss(),
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			// A client-only SPA like msvens/chess and mphotos-svelte: one shell served for every
			// path, data fetched from /data/ at runtime (see `pnpm data:export`).
			adapter: adapter({ fallback: 'index.html' })
		}),
		// Renders Svelte components into jsdom for @testing-library/svelte tests
		// (resolve.conditions tweak + auto-cleanup between tests). Test-only.
		svelteTesting()
	],
	server: {
		port: 3005,
		strictPort: true,
		watch: {
			// `pnpm build` (part of `pnpm check`) rewrites build/, and a running dev server
			// takes a changed .html file there for a source change and reloads the page.
			ignored: [`${fileURLToPath(new URL('./build', import.meta.url))}/**`]
		}
	},
	preview: {
		port: 3005,
		strictPort: true
	},
	test: {
		// Two environments: components render into jsdom; everything else (pure logic, and
		// later the data scripts) runs in plain Node.
		projects: [
			{
				extends: './vite.config.ts',
				test: {
					name: 'client',
					environment: 'jsdom',
					setupFiles: ['src/setupTests.ts'],
					include: ['src/**/*.svelte.{test,spec}.{js,ts}']
				}
			},
			{
				extends: './vite.config.ts',
				test: {
					name: 'server',
					environment: 'node',
					include: ['src/**/*.{test,spec}.{js,ts}', 'scripts/**/*.{test,spec}.ts'],
					exclude: ['src/**/*.svelte.{test,spec}.{js,ts}']
				}
			}
		]
	}
});
