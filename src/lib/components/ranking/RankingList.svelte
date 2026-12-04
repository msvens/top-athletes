<script lang="ts">
	import AthletePhoto from '$lib/components/AthletePhoto.svelte';
	import { localeOf, type Language } from '$lib/i18n';
	import { localize } from '$lib/model/text';
	import type { Dimension } from '$lib/model/score';
	import type { Settings } from '$lib/model/settings';
	import { bands, rowDrivers, type Drivers } from '$lib/ranking/explain';
	import type { RankingRow } from '$lib/ranking/ranking';
	import type { Countries, SportInfo } from '$lib/ranking/types';
	import { format, getTranslation } from '$lib/translations';

	let {
		rows,
		settings,
		explainMoves = false,
		sports,
		countries,
		lang
	}: {
		rows: RankingRow[];
		settings: Settings;
		/** Show the computed "lifted by / held back by" line. Off for the default ranking, where
		 * the written summary already says it; on once the visitor changes the weights. */
		explainMoves?: boolean;
		sports: Record<string, SportInfo>;
		countries: Countries;
		lang: Language;
	} = $props();

	const t = $derived(getTranslation(lang));
	const listFormat = $derived(new Intl.ListFormat(localeOf(lang), { type: 'conjunction' }));

	const groups = $derived(bands(rows, settings));
	const drivers = $derived(rowDrivers(rows, settings));

	const nouns = (dims: Dimension[]) => listFormat.format(dims.map((d) => t.explain.nouns[d]));
	const sportName = (id: string) => sports[id]?.name[lang] ?? id;
	const countryNames = (codes: string[]) => codes.map((c) => countries[c]?.[lang] ?? c).join(' / ');

	function capitalise(s: string): string {
		return s.charAt(0).toUpperCase() + s.slice(1);
	}

	function whyHere(d: Drivers | undefined): string {
		if (!d) return '';
		const parts: string[] = [];
		if (d.lifted.length) parts.push(format(t.explain.lifted, { list: nouns(d.lifted) }));
		if (d.heldBack.length) parts.push(format(t.explain.heldBack, { list: nouns(d.heldBack) }));
		return capitalise(parts.join(' · '));
	}

	function bandText(band: (typeof groups)[number]): string {
		const parts: string[] = [];
		if (band.lifted.length) parts.push(format(t.explain.bandStrong, { list: nouns(band.lifted) }));
		if (band.heldBack.length)
			parts.push(format(t.explain.bandWeak, { list: nouns(band.heldBack) }));
		parts.push(
			format(t.explain.bandSports, {
				list: listFormat.format(band.sports.map((s) => sportName(s).toLowerCase()))
			})
		);
		return parts.join(' ');
	}
</script>

{#if rows.length === 0}
	<p class="py-8 text-center text-neutral-500">{t.list.empty}</p>
{:else}
	{#each groups as band (band.from)}
		<section class="mt-8 first:mt-4" aria-labelledby="band-{band.from}">
			<h2 id="band-{band.from}" class="text-sm font-semibold">
				{format(t.explain.band, { from: band.from, to: band.to })}
			</h2>
			<p class="mt-0.5 text-sm text-neutral-500 dark:text-neutral-400">{bandText(band)}</p>
			<ol class="mt-2 divide-y divide-neutral-200 dark:divide-neutral-800" start={band.from}>
				{#each band.rows as row (row.athlete.slug)}
					{@const a = row.athlete}
					{@const why = explainMoves ? whyHere(drivers.get(a.slug)) : ''}
					<li class="flex gap-4 py-4">
						<div class="w-7 shrink-0 text-right">
							<div class="text-lg font-semibold tabular-nums">{row.rank}</div>
							{#if row.change !== 0}
								{@const label = format(row.change > 0 ? t.list.up : t.list.down, {
									n: Math.abs(row.change)
								})}
								<div class="text-xs text-neutral-500 tabular-nums" title={label}>
									<span aria-hidden="true">{row.change > 0 ? '▲' : '▼'}{Math.abs(row.change)}</span>
									<span class="sr-only">{label}</span>
								</div>
							{/if}
						</div>
						<AthletePhoto slug={a.slug} name={a.name} photo={a.photo} />
						<div class="min-w-0 flex-1">
							<div class="flex items-baseline justify-between gap-4">
								<h3 class="font-semibold">{a.name}</h3>
								<span class="shrink-0 text-sm text-neutral-500 tabular-nums dark:text-neutral-400">
									{row.total.toFixed(1)}
								</span>
							</div>
							<div class="text-xs text-neutral-500 dark:text-neutral-400">
								{sportName(a.sport)} · {countryNames(a.countries)} · {a.career.start}–{a.career
									.end ?? ''}
							</div>
							<p class="mt-1 text-sm text-neutral-700 dark:text-neutral-300">
								{localize(a.summary, lang)}
							</p>
							{#if why}
								<p class="mt-1 text-xs text-neutral-500 italic dark:text-neutral-400">{why}</p>
							{/if}
						</div>
					</li>
				{/each}
			</ol>
		</section>
	{/each}
{/if}
