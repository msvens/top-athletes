<!--
	English text of the About page. Prose with markup, so a component per language rather than
	translation keys (as in msvens/chess); the route picks one by the current language.
-->
<script lang="ts">
	import Link from '$lib/components/ui/Link.svelte';
</script>

<h1 class="mb-6 text-2xl font-light text-neutral-900 sm:text-3xl dark:text-neutral-200">
	About Top Athletes
</h1>

<div class="space-y-4 text-neutral-600 dark:text-neutral-400">
	<p>
		Who is the greatest athlete of all time? Lists that answer it usually hide their reasoning. Top
		Athletes tries the opposite: an open model where every factor is visible, and where you can
		change the weights yourself and watch the ranking move.
	</p>
	<p>
		The model asks two questions. How far above their rivals was the athlete, in their own sport?
		And how hard is that sport to dominate: how many people play it, and in how many countries?
		<Link href="/method">How the ranking works</Link> explains every lever and its default.
	</p>

	<div class="pt-6">
		<h2 class="mb-4 text-xl font-medium text-neutral-900 dark:text-neutral-200">
			How the data is made
		</h2>
		<p>
			The 500 athletes are researched by Claude, Anthropic's AI model, running unattended: it writes
			each athlete from its own knowledge, checked against Wikipedia and Wikidata. A second,
			independent pass verifies every file, and each sport is then calibrated as a set. The sport
			figures (players, nations, money) come from federations and surveys and are marked as sourced
			or estimated on each sport's page.
		</p>
		<p class="mt-3">
			That means mistakes are possible. If you find one, please tell us on the
			<Link href="/feedback">feedback page</Link> (it needs you to sign in), or report it as an
			<Link href="https://github.com/msvens/top-athletes/issues">issue on GitHub</Link>.
		</p>
	</div>

	<div class="pt-6">
		<h2 class="mb-4 text-xl font-medium text-neutral-900 dark:text-neutral-200">Photos</h2>
		<p>
			All photos come from <Link href="https://commons.wikimedia.org">Wikimedia Commons</Link> and are
			used under their free licences; cropped versions keep the original licence. Every photographer and
			licence is listed on the <Link href="/credits">photo credits</Link> page.
		</p>
	</div>

	<div class="pt-6">
		<h2 class="mb-4 text-xl font-medium text-neutral-900 dark:text-neutral-200">
			Thank you, Wikimedia
		</h2>
		<p>
			This site could not exist without the volunteers of
			<Link href="https://www.wikipedia.org">Wikipedia</Link>,
			<Link href="https://www.wikidata.org">Wikidata</Link> and
			<Link href="https://commons.wikimedia.org">Wikimedia Commons</Link>, and the
			<Link href="https://wikimediafoundation.org">Wikimedia Foundation</Link> that keeps them running.
			Wikidata gives every athlete an identity and the basic facts: birth, nationality, career. Wikipedia,
			in many languages, is where every claim about an athlete's titles and records is checked before
			it reaches the site. And every photo here is the work of a photographer or an archive that chose
			to share it freely on Commons.
		</p>
		<p class="mt-3">
			If you find Top Athletes useful, please consider
			<Link href="https://donate.wikimedia.org">supporting Wikimedia</Link>.
		</p>
	</div>

	<div class="pt-6">
		<h2 class="mb-4 text-xl font-medium text-neutral-900 dark:text-neutral-200">Who's behind it</h2>
		<p>
			Top Athletes is built and maintained by Martin Svensson. You can find me on
			<Link href="https://linkedin.com/in/msvens">LinkedIn</Link>.
		</p>
	</div>

	<div class="pt-6">
		<h2 class="mb-4 text-xl font-medium text-neutral-900 dark:text-neutral-200">
			Technical details
		</h2>
		<p class="mb-3">
			The site and its data are open source:
			<Link href="https://github.com/msvens/top-athletes">msvens/top-athletes</Link>. It is built
			with:
		</p>
		<ul class="ml-2 list-inside list-disc space-y-2">
			<li>
				<Link href="https://svelte.dev/docs/kit">SvelteKit</Link>, as a static site rendered in the
				browser
			</li>
			<li><Link href="https://svelte.dev">Svelte 5</Link></li>
			<li><Link href="https://www.typescriptlang.org">TypeScript</Link></li>
			<li><Link href="https://tailwindcss.com">Tailwind CSS v4</Link></li>
			<li><Link href="https://heroicons.com">Heroicons</Link></li>
			<li>
				<Link href="https://claude.com/product/claude-code">Claude Code</Link> — the research pipeline
				behind the data
			</li>
			<li><Link href="https://vitest.dev">Vitest</Link> — the tests</li>
		</ul>
	</div>

	<div class="pt-6">
		<h2 class="mb-4 text-xl font-medium text-neutral-900 dark:text-neutral-200">Other projects</h2>
		<ul class="ml-2 list-inside list-disc space-y-2">
			<li>
				<Link href="https://chess.msvens.com">msvens chess</Link> — Swedish chess results and players
			</li>
			<li><Link href="https://www.mellowtech.org">Mellowtech Photos</Link> — my photo blog</li>
			<li><Link href="https://resume.msvens.com">Resume</Link> — my full resume</li>
		</ul>
	</div>
</div>
