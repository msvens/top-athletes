<script lang="ts">
	import { language } from '$lib/stores/language.svelte';
	import { localeOf } from '$lib/i18n';
	import type { Dimension } from '$lib/model/score';
	import type { Settings } from '$lib/model/settings';
	import { bands, type Band } from '$lib/ranking/explain';
	import type { RankingRow } from '$lib/ranking/ranking';
	import type { SportInfo } from '$lib/ranking/types';
	import { format, getTranslation } from '$lib/translations';

	let {
		rows,
		settings,
		sports
	}: {
		rows: RankingRow[];
		settings: Settings;
		sports: Record<string, SportInfo>;
	} = $props();

	const lang = $derived(language.current);
	const t = $derived(getTranslation(lang));
	const listFormat = $derived(new Intl.ListFormat(localeOf(lang), { type: 'conjunction' }));
	const nouns = (dims: Dimension[]) => listFormat.format(dims.map((d) => t.explain.nouns[d]));
	const sportName = (id: string) => sports[id]?.name[lang] ?? id;

	function bandText(band: Band): string {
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

<!-- What characterises each stretch of the current ranking; recomputed as the settings change. -->
<dl class="space-y-2">
	{#each bands(rows, settings) as band (band.from)}
		<div>
			<dt class="font-medium text-neutral-800 dark:text-neutral-200">
				{format(t.explain.band, { from: band.from, to: band.to })}
			</dt>
			<dd>{bandText(band)}</dd>
		</div>
	{/each}
</dl>
