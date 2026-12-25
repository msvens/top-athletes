<script lang="ts">
	import { language } from '$lib/stores/language.svelte';
	/**
	 * The filters above the table: gender, decade, country and sport. Each narrows the list; the
	 * table then shows the rank within the filter with the overall rank in brackets.
	 */
	import { Select, type SelectLabels, type SelectOption } from '@msvens/mellow-ui';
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
		(['all', 'm', 'f'] as GenderFilter[]).map((g) => ({ value: g, label: t.controls.gender[g] }))
	);

	// Newest first: 2020s, 2010s, … back to the earliest career in the data.
	const decadeItems = $derived.by(() => {
		const first = Math.floor(Math.min(...athletes.map((a) => a.career.start)) / 10) * 10;
		const items: SelectOption<string | number>[] = [{ value: ALL, label: t.filters.allDecades }];
		for (let d = Math.floor(currentYear / 10) * 10; d >= first; d -= 10)
			items.push({ value: d, label: format(t.filters.decadeItem, { decade: d }) });
		return items;
	});

	const countryItems = $derived.by(() => {
		const codes = [...new Set(athletes.flatMap((a) => a.countries))];
		const items = codes
			.map((c) => ({ value: c, label: countries[c]?.[lang] ?? c, subtitle: c }))
			.sort((a, b) => collator.compare(a.label, b.label));
		return [{ value: ALL, label: t.filters.allCountries }, ...items];
	});

	const sportItems = $derived.by(() => {
		const ids = [...new Set(athletes.map((a) => a.sport))];
		const items = ids
			.map((id) => ({ value: id, label: sports[id]?.name[lang] ?? id }))
			.sort((a, b) => collator.compare(a.label, b.label));
		return [{ value: ALL, label: t.filters.allSports }, ...items];
	});

	const searchLabels = $derived<SelectLabels>({
		search: t.filters.search,
		noResults: t.filters.noResults,
		count: (shown, total) => format(t.filters.resultCount, { shown, total })
	});
</script>

<div class="grid grid-cols-2 gap-2 md:grid-cols-4">
	<Select
		options={genderItems}
		value={filters.gender}
		onchange={(value) => (filters.gender = value)}
		aria-label={t.controls.gender.label}
		compact
	/>
	<Select
		options={decadeItems}
		value={filters.decade ?? ALL}
		onchange={(value) => (filters.decade = value === ALL ? null : Number(value))}
		aria-label={t.filters.decade}
		compact
	/>
	<Select
		options={countryItems}
		value={filters.country ?? ALL}
		onchange={(value) => (filters.country = value === ALL ? null : value)}
		aria-label={t.filters.country}
		search
		labels={searchLabels}
		compact
	/>
	<Select
		options={sportItems}
		value={filters.sport ?? ALL}
		onchange={(value) => (filters.sport = value === ALL ? null : value)}
		aria-label={t.filters.sport}
		search
		labels={searchLabels}
		compact
	/>
</div>
