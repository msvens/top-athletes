<script lang="ts">
	import { language } from '$lib/stores/language.svelte';
	/**
	 * The filters above the table: gender, decade, country and sport. Each narrows the list; the
	 * table then shows the rank within the filter with the overall rank in brackets.
	 */
	import SearchableSelectableList from '$lib/components/ui/SearchableSelectableList.svelte';
	import SelectableList from '$lib/components/ui/SelectableList.svelte';
	import type { SelectableListItem } from '$lib/components/ui/listItems';
	import { localeOf } from '$lib/i18n';
	import type {
		Countries,
		Filters,
		GenderFilter,
		RankingAthlete,
		SportInfo
	} from '$lib/ranking/types';
	import { format, getTranslation } from '$lib/translations';

	let {
		filters = $bindable(),
		athletes,
		sports,
		countries,
		currentYear
	}: {
		filters: Filters;
		/** All athletes, so the options list only what exists in the data. */
		athletes: RankingAthlete[];
		sports: Record<string, SportInfo>;
		countries: Countries;
		currentYear: number;
	} = $props();

	const lang = $derived(language.current);
	const t = $derived(getTranslation(lang));
	const collator = $derived(new Intl.Collator(localeOf(lang)));
	const ALL = 'all';

	const genderItems = $derived(
		(['all', 'm', 'f'] as GenderFilter[]).map((g) => ({ id: g, label: t.controls.gender[g] }))
	);

	// Newest first: 2020s, 2010s, … back to the earliest career in the data.
	const decadeItems = $derived.by(() => {
		const first = Math.floor(Math.min(...athletes.map((a) => a.career.start)) / 10) * 10;
		const items: SelectableListItem[] = [{ id: ALL, label: t.filters.allDecades }];
		for (let d = Math.floor(currentYear / 10) * 10; d >= first; d -= 10)
			items.push({ id: d, label: format(t.filters.decadeItem, { decade: d }) });
		return items;
	});

	const countryItems = $derived.by(() => {
		const codes = [...new Set(athletes.flatMap((a) => a.countries))];
		const items = codes
			.map((c) => ({ id: c, label: countries[c]?.[lang] ?? c, subtitle: c }))
			.sort((a, b) => collator.compare(a.label, b.label));
		return [{ id: ALL, label: t.filters.allCountries }, ...items];
	});

	const sportItems = $derived.by(() => {
		const ids = [...new Set(athletes.map((a) => a.sport))];
		const items = ids
			.map((id) => ({ id, label: sports[id]?.name[lang] ?? id }))
			.sort((a, b) => collator.compare(a.label, b.label));
		return [{ id: ALL, label: t.filters.allSports }, ...items];
	});
</script>

<div class="grid grid-cols-2 gap-2 md:grid-cols-4">
	<SelectableList
		variant="dropdown"
		items={genderItems}
		selectedId={filters.gender}
		onSelect={(id) => (filters.gender = id as GenderFilter)}
		title={t.controls.gender.label}
		placeholder={t.controls.gender.all}
		density="compact"
	/>
	<SelectableList
		variant="dropdown"
		items={decadeItems}
		selectedId={filters.decade ?? ALL}
		onSelect={(id) => (filters.decade = id === ALL ? null : Number(id))}
		title={t.filters.decade}
		placeholder={t.filters.allDecades}
		density="compact"
	/>
	<SearchableSelectableList
		items={countryItems}
		selectedId={filters.country ?? ALL}
		onSelect={(id) => (filters.country = id === ALL ? null : String(id))}
		title={t.filters.country}
		placeholder={t.filters.allCountries}
		filterPlaceholder={t.filters.search}
		noResultsLabel={t.filters.noResults}
		resultCountTemplate={t.filters.resultCount}
		density="compact"
	/>
	<SearchableSelectableList
		items={sportItems}
		selectedId={filters.sport ?? ALL}
		onSelect={(id) => (filters.sport = id === ALL ? null : String(id))}
		title={t.filters.sport}
		placeholder={t.filters.allSports}
		filterPlaceholder={t.filters.search}
		noResultsLabel={t.filters.noResults}
		resultCountTemplate={t.filters.resultCount}
		density="compact"
	/>
</div>
<!-- A filter, not a dial: it only narrows this list, so it lives here rather than in Tune. -->
<label
	class="mt-2 inline-flex items-center gap-2 text-xs text-neutral-600 dark:text-neutral-400"
	title={t.controls.regional.help}
>
	<input type="checkbox" bind:checked={filters.regional} />
	{t.controls.regional.label}
</label>
