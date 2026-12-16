<script lang="ts">
	/** Everything we have on one athlete. The route fetches the data; this only lays it out. */
	import { ChevronRight, Icon } from 'svelte-hero-icons';
	import PageHead from '$lib/components/layout/PageHead.svelte';
	import AthletePhoto from '$lib/components/AthletePhoto.svelte';
	import Flag from '$lib/components/Flag.svelte';
	import FlagButton from './FlagButton.svelte';
	import FlagForm from './FlagForm.svelte';
	import RankVote from './RankVote.svelte';
	import TalkPanel from './TalkPanel.svelte';
	import { localeOf } from '$lib/i18n';
	import type { Athlete, Countries, Localized } from '$lib/model/schema';
	import { localize } from '$lib/model/text';
	import { countrySlug } from '$lib/ranking/countries';
	import type { Standing } from '$lib/ranking/standing';
	import type { BackTarget } from '$lib/navigation/back';
	import { guidance } from '$lib/ranking/guidance';
	import { matchingPreset, PRESETS, type PresetId } from '$lib/model/presets';
	import { language } from '$lib/stores/language.svelte';
	import { settings } from '$lib/stores/settings.svelte';
	import { format, getTranslation } from '$lib/translations';

	let {
		data
	}: {
		data: {
			athlete: Athlete;
			/** Rank, score and the sport's multiplier at the visitor's settings. */
			standing: Standing;
			/** The athlete's rank under every preset. */
			ranks: Record<PresetId, number>;
			currentYear: number;
			/** Number of athletes in the ranking. */
			of: number;
			sport: { id: string; name: Localized };
			countries: Countries;
			/** Where "←" goes: the page the visitor came from (see $lib/navigation/back.ts). */
			back: BackTarget;
		};
	} = $props();

	const lang = $derived(language.current);
	const t = $derived(getTranslation(lang));
	const a = $derived(data.athlete);
	const countryName = (code: string) => data.countries[code]?.[lang] ?? code;

	const activePreset = $derived(matchingPreset(settings.current));
	const notes = $derived(
		guidance({
			athlete: a,
			standing: data.standing,
			settings: settings.current,
			ranks: data.ranks,
			activePreset,
			currentYear: data.currentYear
		})
	);
	const presetName = (id: PresetId) => t.controls.preset[id].label;

	// Everything below that depends on the levers is computed from the visitor's settings; the
	// written texts (summary, rationales) are lever-neutral by rule.
	const w = $derived(settings.current.weights);
	const scoreRows = $derived([
		{ label: t.controls.peakBalance.peakLong, score: a.scores.peak, counted: w.D > 0 },
		{ label: t.controls.peakBalance.longevityLong, score: a.scores.longevity, counted: w.D > 0 },
		{
			label: t.controls.fieldDepth.label,
			score: a.scores.fieldDepth,
			counted: settings.current.fieldDepth > 0
		},
		{ label: t.controls.dimensions.C.label, score: a.scores.culturalImpact, counted: w.C > 0 }
	]);
	const sportRows = $derived(
		(['P', 'B', 'E'] as const).map((d) => ({
			label: t.controls.dimensions[d].label,
			help: t.controls.dimensions[d].help,
			value: data.standing.values[d],
			counted: w[d] > 0
		}))
	);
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
	<!-- Back in history when the visitor came from inside the site: same scroll position, and the
	     ranking's filters and search come back (its snapshot). Otherwise an ordinary link. -->
	<a
		href={data.back.href}
		onclick={(e) => {
			if (data.back.history) {
				e.preventDefault();
				history.back();
			}
		}}
		class="text-sm text-neutral-500 hover:underline dark:text-neutral-400"
	>
		{format(t.athlete.back, { page: data.back.label })}
	</a>

	<header class="mt-4 flex gap-4 sm:gap-6">
		{#if a.image}
			<img
				src="/photos/{a.slug}/portrait.webp"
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
				class="group/flag mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-neutral-600 dark:text-neutral-400"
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
				<FlagButton section="career" />
			</p>
			{#if a.career.note}
				<p class="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
					{localize(a.career.note, lang)}
				</p>
			{/if}
			<p class="mt-3 text-lg font-semibold">
				{format(t.athlete.rank, { rank: data.standing.defaultRank, n: data.of })}
			</p>
			{#if !settings.isDefault}
				<p class="font-semibold">
					{format(t.athlete.atYourSettings, { rank: data.standing.rank })}
				</p>
			{/if}
			<p class="text-sm text-neutral-500 tabular-nums dark:text-neutral-400">
				{format(t.athlete.score, { score: data.standing.total.toFixed(1) })}
			</p>
			<RankVote slug={a.slug} />
		</div>
	</header>
	<TalkPanel />
	<FlagForm slug={a.slug} section="career" />

	<div class="group/flag mt-6 flex items-start gap-1">
		<p class="text-neutral-800 dark:text-neutral-200">{localize(a.summary, lang)}</p>
		<FlagButton section="summary" />
	</div>
	<FlagForm slug={a.slug} section="summary" />

	{#if a.story}
		<!-- The career in our own words (rubric "Career story"), folded by default; paragraphs are
		split by blank lines. -->
		<details class="group group/flag mt-6">
			<summary
				class="flex cursor-pointer list-none items-center gap-1 [&::-webkit-details-marker]:hidden"
			>
				<Icon
					src={ChevronRight}
					class="h-4 w-4 shrink-0 transition-transform group-open:rotate-90"
					aria-hidden="true"
				/>
				<h2 class="font-semibold">{t.athlete.story}</h2>
				<FlagButton section="story" />
			</summary>
			<div class="mt-2 space-y-3 text-sm text-neutral-700 sm:text-base dark:text-neutral-300">
				{#each localize(a.story, lang).split(/\n\s*\n/) as paragraph, i (i)}
					<p>{paragraph}</p>
				{/each}
			</div>
		</details>
		<FlagForm slug={a.slug} section="story" />
	{/if}

	<!-- Generated from the numbers and the visitor's settings, never written by hand. -->
	<section class="mt-6">
		{#if notes.length}
			<h2 class="font-semibold">{t.athlete.why}</h2>
			<ul class="mt-2 list-disc space-y-1 pl-5 text-sm text-neutral-700 dark:text-neutral-300">
				{#each notes as note (note.kind)}
					<li>
						{format(t.athlete.note[note.kind], note.params)}
						<button
							type="button"
							class="underline hover:no-underline"
							onclick={() =>
								(settings.current = structuredClone(
									PRESETS.find((p) => p.id === note.preset)!.settings
								))}
						>
							{format(note.best ? t.athlete.presetRankBest : t.athlete.presetRank, {
								preset: presetName(note.preset),
								rank: note.rank
							})}
						</button>
					</li>
				{/each}
			</ul>
		{/if}
		<p class="mt-3 text-xs text-neutral-500 dark:text-neutral-400">
			<span class="font-medium">{t.athlete.byPreset}:</span>
			{#each PRESETS as preset, i (preset.id)}
				{#if i > 0}<span aria-hidden="true">&nbsp;· </span>{/if}
				<button
					type="button"
					onclick={() => (settings.current = structuredClone(preset.settings))}
					class="hover:underline {activePreset === preset.id
						? 'font-semibold text-neutral-900 dark:text-neutral-100'
						: ''}"
				>
					{presetName(preset.id)} #{data.ranks[preset.id]}
				</button>
			{/each}
		</p>
	</section>

	<section class="group/flag mt-8">
		<div class="flex items-center gap-1">
			<h2 class="font-semibold">{t.athlete.scores}</h2>
			<FlagButton section="scores" />
		</div>
		<FlagForm slug={a.slug} section="scores" />
		<dl class="mt-3 space-y-4">
			{#each scoreRows as row (row.label)}
				<div class={row.counted ? '' : 'opacity-50'}>
					<div class="flex items-baseline justify-between gap-4 text-sm">
						<dt class="font-medium">
							{row.label}
							{#if !row.counted}
								<span class="font-normal text-neutral-500">· {t.athlete.notCounted}</span>
							{/if}
						</dt>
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

	<section class="group/flag mt-8">
		<div class="flex items-center gap-1">
			<h2 class="font-semibold">{t.athlete.sport}</h2>
			<FlagButton section="sport" />
		</div>
		<FlagForm slug={a.slug} section="sport" />
		<p class="mt-1 text-sm">
			{format(t.athlete.factorLine, {
				sport: data.sport.name[lang],
				factor: `×${data.standing.factor.toFixed(2)}`
			})}
		</p>
		<p class="mt-1 text-sm text-neutral-500 dark:text-neutral-400">{t.athlete.sportHelp}</p>
		<dl class="mt-3 space-y-4">
			{#each sportRows as row (row.label)}
				<div class={row.counted ? '' : 'opacity-50'}>
					<div class="flex items-baseline justify-between gap-4 text-sm">
						<dt class="font-medium">
							{row.label}
							{#if !row.counted}
								<span class="font-normal text-neutral-500">· {t.athlete.notCounted}</span>
							{/if}
						</dt>
						<dd class="tabular-nums">{Math.round(row.value)}</dd>
					</div>
					{@render bar(row.value)}
					<dd class="mt-1 text-sm text-neutral-600 dark:text-neutral-400">{row.help}</dd>
				</div>
			{/each}
		</dl>
	</section>

	<section class="group/flag mt-8">
		<div class="flex items-center gap-1">
			<h2 class="font-semibold">{t.athlete.achievements}</h2>
			<FlagButton section="achievements" />
		</div>
		<FlagForm slug={a.slug} section="achievements" />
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
			<p class="group/flag flex items-center gap-1">
				<a href={a.image.page} rel="external noopener" class="hover:underline">
					{format(t.athlete.photo, { author: a.image.author, license: a.image.license })}
				</a>
				<FlagButton section="photo" />
			</p>
			<FlagForm slug={a.slug} section="photo" />
		{/if}
		<p>{format(t.athlete.researched, { date: researched })}</p>
		<p>
			<a href="/feedback/{a.slug}" class="underline hover:no-underline">{t.athlete.report}</a>
		</p>
	</footer>
</main>
