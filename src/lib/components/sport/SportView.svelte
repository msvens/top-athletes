<script lang="ts">
	/** One sport: its values per gender, how they score, and its athletes. Data from the route. */
	import { Badge } from '@msvens/mellow-ui';
	import PageHead from '$lib/components/layout/PageHead.svelte';
	import AthletePhoto from '$lib/components/AthletePhoto.svelte';
	import Flag from '$lib/components/Flag.svelte';
	import { localeOf } from '$lib/i18n';
	import type { Countries, Localized, SportValue } from '$lib/model/schema';
	import type { SportGender } from '$lib/ranking/sports';
	import { localize } from '$lib/model/text';
	import { matchingPreset } from '$lib/model/presets';
	import { language } from '$lib/stores/language.svelte';
	import { settings } from '$lib/stores/settings.svelte';
	import { format, getTranslation } from '$lib/translations';

	let {
		data
	}: {
		data: {
			sport: { name: Localized; regional: boolean };
			genders: SportGender[];
			countries: Countries;
		};
	} = $props();

	const lang = $derived(language.current);
	const t = $derived(getTranslation(lang));
	// The multiplier and ranks follow the visitor's settings; say which ranking that is.
	const preset = $derived(matchingPreset(settings.current));
	const rankingName = $derived(preset ? t.controls.preset[preset].label : t.controls.customPreset);
	const locale = $derived(localeOf(lang));
	const compact = $derived(new Intl.NumberFormat(locale, { notation: 'compact' }));
	const dollars = $derived(
		new Intl.NumberFormat(locale, {
			style: 'currency',
			currency: 'USD',
			notation: 'compact',
			maximumFractionDigits: 1
		})
	);
	// How sure a value is: filled when sourced, outlined when derived, dashed when estimated.
	const badge = {
		sourced: { variant: 'tinted', class: 'ml-1' },
		derived: { variant: 'outlined', class: 'ml-1' },
		estimate: { variant: 'outlined', class: 'ml-1 border-dashed text-fg-muted' }
	} as const;
	const latest = (codes: string[]) => codes[codes.length - 1];
	const countryName = (code: string) => data.countries[code]?.[lang] ?? code;

	type Gender = SportGender;
	function measures(g: Gender) {
		return [
			{
				label: t.controls.dimensions.P.label,
				value: g.values.practitioners,
				raw: `${compact.format(g.values.practitioners.value)} ${t.sports.raw.practitioners}`,
				score: g.scores.P,
				scale: t.sports.scaleP
			},
			{
				label: t.controls.dimensions.B.label,
				value: g.values.nations,
				raw: `${g.values.nations.value} ${t.sports.raw.nations}`,
				score: g.scores.B,
				scale: t.sports.scaleB
			},
			{
				label: t.controls.dimensions.E.label,
				value: g.values.earnings,
				raw: `${dollars.format(g.values.earnings.value)} ${t.sports.raw.earnings}`,
				score: g.scores.E,
				scale: t.sports.scaleE
			}
		] satisfies { label: string; value: SportValue; raw: string; score: number; scale: string }[];
	}
</script>

<PageHead
	title={data.sport.name[lang]}
	description={format(t.meta.sportDescription, { name: data.sport.name[lang] })}
/>

{#snippet bar(value: number)}
	<div class="h-1.5 w-full rounded-full bg-line">
		<div class="h-1.5 rounded-full bg-fg-muted" style="width: {value}%"></div>
	</div>
{/snippet}

<main class="mx-auto max-w-3xl px-4 py-8">
	<a href="/sports" class="text-sm text-fg-muted hover:underline">
		{t.sports.back}
	</a>
	<h1 class="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">{data.sport.name[lang]}</h1>
	{#if data.sport.regional}
		<p class="mt-2 text-sm text-fg-muted">{t.sports.regional}</p>
	{/if}

	{#each data.genders as g (g.gender)}
		<section class="mt-8">
			<h2 class="text-xl font-semibold">{t.controls.gender[g.gender]}</h2>
			<p class="mt-1 text-sm">
				{format(t.sports.factorLine, { ranking: rankingName, factor: `×${g.factor.toFixed(2)}` })}
			</p>

			<dl class="mt-4 space-y-5">
				{#each measures(g) as m (m.label)}
					<div>
						<div class="flex items-baseline justify-between gap-4 text-sm">
							<dt class="font-medium">{m.label}</dt>
							<dd class="tabular-nums">{Math.round(m.score)}</dd>
						</div>
						{@render bar(m.score)}
						<dd class="mt-1 text-sm">
							{m.raw}
							<Badge
								variant={badge[m.value.confidence].variant}
								class={badge[m.value.confidence].class}
								tooltip={t.sports.confidenceHelp[m.value.confidence]}
							>
								{t.sports.confidence[m.value.confidence]}
							</Badge>
						</dd>
						<dd class="mt-1 text-xs text-fg-muted">
							<span class="font-medium">{t.sports.basis}:</span>
							{localize(m.value.basis, lang)}
						</dd>
						<dd class="text-xs text-fg-muted">
							{t.sports.sources}:
							{#each m.value.sources as src, i (src)}
								{#if i > 0}·{/if}
								<a href={src} rel="external noopener" class="hover:underline">
									{new URL(src).hostname.replace(/^www\./, '')}
								</a>
							{:else}
								{t.sports.noSources}
							{/each}
						</dd>
						<dd class="text-xs text-fg-muted">{m.scale}</dd>
					</div>
				{/each}
			</dl>

			<h3 class="mt-6 font-semibold">{t.sports.athletes} ({g.athletes.length})</h3>
			<ol class="mt-2 divide-y-(length:--ui-border-width) divide-line text-sm">
				{#each g.athletes as a (a.slug)}
					<li>
						<a
							href="/ranking/{a.slug}"
							class="flex items-center gap-3 py-1.5 hover:bg-surface-hover"
						>
							<span class="w-10 text-right font-semibold tabular-nums" title={t.sports.rank}>
								{a.rank}
							</span>
							<AthletePhoto slug={a.slug} name={a.name} photo={a.photo} size={28} />
							<span class="min-w-0 flex-1 truncate font-medium">{a.name}</span>
							<Flag code={latest(a.countries)} name={countryName(latest(a.countries))} />
							<span class="w-24 text-right text-xs text-fg-muted tabular-nums">
								{a.career.start}–{a.career.end ?? ''}
							</span>
						</a>
					</li>
				{/each}
			</ol>
		</section>
	{/each}
</main>
