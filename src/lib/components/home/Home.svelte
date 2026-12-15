<script lang="ts">
	/**
	 * The front page, as in msvens/chess: a short hero, the current top five, and links into the
	 * sections. Counts come from the data, and the top five follows the visitor's settings, so it
	 * matches the ranking one click away.
	 */
	import {
		ArrowRight,
		Calendar,
		GlobeEuropeAfrica,
		Icon,
		InformationCircle,
		Trophy,
		ListBullet,
		type IconSource
	} from 'svelte-hero-icons';
	import AthletePhoto from '$lib/components/AthletePhoto.svelte';
	import type { Dataset } from '$lib/data/dataset';
	import { LIST_SIZE } from '$lib/model/listSize';
	import { buildRows } from '$lib/ranking/ranking';
	import { DEFAULT_FILTERS } from '$lib/ranking/types';
	import { language } from '$lib/stores/language.svelte';
	import { session } from '$lib/stores/session.svelte';
	import { settings } from '$lib/stores/settings.svelte';
	import { format, getTranslation } from '$lib/translations';

	let { data }: { data: Dataset } = $props();

	const t = $derived(getTranslation(language.current).front);
	// Exact counts for the text; the section's name uses the rounded size, like the navbar.
	const counts = $derived({
		top: LIST_SIZE,
		n: data.athletes.length,
		sports: new Set(data.athletes.map((a) => a.sport)).size
	});
	const top = $derived(
		buildRows(data.athletes, settings.current, DEFAULT_FILTERS, data.sports, data.ctx).slice(0, 5)
	);

	interface Section {
		href: string;
		icon: IconSource;
		title: string;
		description: string;
	}
	const sections: Section[] = $derived(
		(
			[
				['/ranking', ListBullet, t.sections.ranking],
				['/sports', Trophy, t.sections.sports],
				['/countries', GlobeEuropeAfrica, t.sections.countries],
				['/decades', Calendar, t.sections.decades],
				['/method', InformationCircle, t.sections.method]
			] as const
		).map(([href, icon, s]) => ({
			href,
			icon,
			title: format(s.title, counts),
			description: format(s.description, counts)
		}))
	);
</script>

<div class="text-center">
	<h1 class="text-2xl font-bold tracking-tight sm:text-3xl">{t.title}</h1>
	<p
		class="mx-auto mt-4 max-w-2xl text-sm text-neutral-600 sm:text-base md:text-lg dark:text-neutral-400"
	>
		{format(t.intro, counts)}
	</p>
</div>

<section
	class="mx-auto mt-12 max-w-3xl rounded border border-neutral-200 p-4 dark:border-neutral-800"
>
	<h2 class="text-sm font-medium text-neutral-500 dark:text-neutral-400">
		{t.top}{#if !settings.isDefault}
			· {t.atYourSettings}{/if}
	</h2>
	<ol class="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-5">
		{#each top as row (row.athlete.slug)}
			<li>
				<a
					href="/ranking/{row.athlete.slug}"
					class="flex items-center gap-3 rounded p-1 hover:bg-neutral-100 sm:flex-col sm:gap-1 sm:text-center dark:hover:bg-neutral-800/50"
				>
					<AthletePhoto
						slug={row.athlete.slug}
						name={row.athlete.name}
						photo={row.athlete.photo}
						sizeClass="size-10 sm:size-16"
					/>
					<span class="text-sm">
						<span class="font-semibold tabular-nums">{row.rank}</span>
						{row.athlete.name}
					</span>
				</a>
			</li>
		{/each}
	</ol>
	<p class="mt-3 text-right text-sm">
		<a href="/ranking" class="inline-flex items-center gap-1 hover:underline">
			{format(t.seeAll, counts)}<Icon src={ArrowRight} class="size-4" />
		</a>
	</p>
</section>

<!-- Why sign up: shown once the session is known, so it never flashes the wrong version. -->
{#if session.loaded}
	<p
		class="mx-auto mt-6 max-w-3xl text-center text-sm text-balance text-neutral-600 dark:text-neutral-400"
	>
		{#if session.user}
			{t.join.signedIn}
		{:else}
			{t.join.text}
			<a href="/signin" class="inline-flex items-center gap-1 font-medium hover:underline">
				{t.join.link}<Icon src={ArrowRight} class="size-4" />
			</a>
		{/if}
	</p>
{/if}

<nav class="mx-auto mt-12 grid max-w-3xl gap-6 sm:grid-cols-2">
	{#each sections as section (section.href)}
		<a href={section.href} class="group flex items-center gap-4">
			<Icon
				src={section.icon}
				class="size-8 shrink-0 stroke-[1.5] text-neutral-400 transition-colors group-hover:text-neutral-900 dark:text-neutral-500 dark:group-hover:text-neutral-200"
				aria-hidden="true"
			/>
			<span>
				<span class="block font-medium group-hover:underline">{section.title}</span>
				<span class="block text-sm text-neutral-500 dark:text-neutral-400">
					{section.description}
				</span>
			</span>
		</a>
	{/each}
</nav>
