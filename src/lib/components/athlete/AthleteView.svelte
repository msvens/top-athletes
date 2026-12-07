<script lang="ts">
	/** Everything we have on one athlete. The route fetches the data; this only lays it out. */
	import PageHead from '$lib/components/layout/PageHead.svelte';
	import AthletePhoto from '$lib/components/AthletePhoto.svelte';
	import Flag from '$lib/components/Flag.svelte';
	import { localeOf } from '$lib/i18n';
	import type { Athlete, Countries, Localized } from '$lib/model/schema';
	import type { SportScores } from '$lib/model/sportScores';
	import { localize } from '$lib/model/text';
	import { countrySlug } from '$lib/ranking/countries';
	import { language } from '$lib/stores/language.svelte';
	import { format, getTranslation } from '$lib/translations';

	let {
		data
	}: {
		data: {
			athlete: Athlete;
			/** Place and score in the default ranking, out of `of` athletes. */
			rank: number;
			of: number;
			total: number;
			sport: { id: string; name: Localized; scores: SportScores };
			countries: Countries;
		};
	} = $props();

	const lang = $derived(language.current);
	const t = $derived(getTranslation(lang));
	const a = $derived(data.athlete);
	const countryName = (code: string) => data.countries[code]?.[lang] ?? code;

	const scoreRows = $derived([
		{ label: t.controls.peakBalance.peakLong, score: a.scores.peak },
		{ label: t.controls.peakBalance.longevityLong, score: a.scores.longevity },
		{ label: t.controls.fieldDepth.label, score: a.scores.fieldDepth },
		{ label: t.controls.dimensions.C.label, score: a.scores.culturalImpact }
	]);
	const sportRows = $derived([
		{
			label: t.controls.dimensions.P.label,
			help: t.controls.dimensions.P.help,
			value: data.sport.scores.P
		},
		{
			label: t.controls.dimensions.B.label,
			help: t.controls.dimensions.B.help,
			value: data.sport.scores.B
		},
		{
			label: t.controls.dimensions.E.label,
			help: t.controls.dimensions.E.help,
			value: data.sport.scores.E
		}
	]);
	const researched = $derived(
		new Date(a.researched).toLocaleDateString(localeOf(lang), { dateStyle: 'medium' })
	);
</script>

<PageHead title={a.name} description={localize(a.summary, lang)} />

{#snippet bar(value: number)}
	<div class="h-1.5 w-full rounded bg-neutral-200 dark:bg-neutral-800">
		<div class="h-1.5 rounded bg-neutral-500 dark:bg-neutral-400" style="width: {value}%"></div>
	</div>
{/snippet}

<main class="mx-auto max-w-3xl px-4 py-8">
	<a href="/athletes" class="text-sm text-neutral-500 hover:underline dark:text-neutral-400">
		{t.athlete.back}
	</a>

	<header class="mt-4 flex gap-4 sm:gap-6">
		{#if a.image}
			<img
				src="/athletes/{a.slug}/portrait.webp"
				alt={a.name}
				width="480"
				height="600"
				class="h-40 w-32 shrink-0 rounded object-cover sm:h-60 sm:w-48"
			/>
		{:else}
			<AthletePhoto slug={a.slug} name={a.name} photo={false} size={96} />
		{/if}
		<div class="min-w-0">
			<h1 class="text-2xl font-bold tracking-tight sm:text-3xl">{a.name}</h1>
			<p class="mt-1 text-neutral-600 dark:text-neutral-400">
				<a href="/sports/{data.sport.id}" class="hover:underline">
					{data.sport.name[lang]}
				</a>{#if a.discipline}
					· {localize(a.discipline, lang)}{/if}
			</p>
			<p
				class="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-neutral-600 dark:text-neutral-400"
			>
				{#each a.countries as code (code)}
					<a
						href="/countries/{countrySlug(code, data.countries)}"
						class="inline-flex items-center gap-1 hover:underline"
					>
						<Flag {code} name={countryName(code)} />{countryName(code)}
					</a>
				{/each}
				<span>· {t.athlete.career} {a.career.start}–{a.career.end ?? t.athlete.active}</span>
			</p>
			{#if a.career.note}
				<p class="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
					{localize(a.career.note, lang)}
				</p>
			{/if}
			<p class="mt-3 text-lg font-semibold">
				{format(t.athlete.rank, { rank: data.rank, n: data.of })}
			</p>
			<p class="text-sm text-neutral-500 tabular-nums dark:text-neutral-400">
				{format(t.athlete.score, { score: data.total.toFixed(1) })}
			</p>
		</div>
	</header>

	<p class="mt-6 text-neutral-800 dark:text-neutral-200">{localize(a.summary, lang)}</p>

	<section class="mt-8">
		<h2 class="font-semibold">{t.athlete.scores}</h2>
		<dl class="mt-3 space-y-4">
			{#each scoreRows as row (row.label)}
				<div>
					<div class="flex items-baseline justify-between gap-4 text-sm">
						<dt class="font-medium">{row.label}</dt>
						<dd class="tabular-nums">{row.score.value}</dd>
					</div>
					{@render bar(row.score.value)}
					<dd class="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
						{localize(row.score.rationale, lang)}
					</dd>
				</div>
			{/each}
		</dl>
	</section>

	<section class="mt-8">
		<h2 class="font-semibold">{t.athlete.sport}</h2>
		<p class="mt-1 text-sm text-neutral-500 dark:text-neutral-400">{t.athlete.sportHelp}</p>
		<dl class="mt-3 space-y-4">
			{#each sportRows as row (row.label)}
				<div>
					<div class="flex items-baseline justify-between gap-4 text-sm">
						<dt class="font-medium">{row.label}</dt>
						<dd class="tabular-nums">{Math.round(row.value)}</dd>
					</div>
					{@render bar(row.value)}
					<dd class="mt-1 text-sm text-neutral-600 dark:text-neutral-400">{row.help}</dd>
				</div>
			{/each}
		</dl>
	</section>

	<section class="mt-8">
		<h2 class="font-semibold">{t.athlete.achievements}</h2>
		<ul class="mt-2 list-disc space-y-1 pl-5 text-sm">
			{#each a.achievements as item, i (i)}
				<li>
					{localize(item.text, lang)}
					<a
						href={item.source}
						rel="external noopener"
						class="text-neutral-500 hover:underline dark:text-neutral-400"
					>
						({t.athlete.source})
					</a>
				</li>
			{/each}
		</ul>
	</section>

	<footer
		class="mt-8 space-y-1 border-t border-neutral-200 pt-4 text-xs text-neutral-500 dark:border-neutral-800 dark:text-neutral-400"
	>
		<p>
			{t.athlete.wikipedia}:
			<a
				href="https://en.wikipedia.org/wiki/{encodeURIComponent(a.wikipedia.en)}"
				rel="external noopener"
				class="hover:underline"
			>
				English
			</a>
			{#if a.wikipedia.sv}
				· <a
					href="https://sv.wikipedia.org/wiki/{encodeURIComponent(a.wikipedia.sv)}"
					rel="external noopener"
					class="hover:underline"
				>
					Svenska
				</a>
			{/if}
		</p>
		{#if a.image}
			<p>
				<a href={a.image.page} rel="external noopener" class="hover:underline">
					{format(t.athlete.photo, { author: a.image.author, license: a.image.license })}
				</a>
			</p>
		{/if}
		<p>{format(t.athlete.researched, { date: researched })}</p>
	</footer>
</main>
