<script lang="ts">
	import type { Language } from '$lib/i18n';
	import type { Settings } from '$lib/model/settings';
	import type { Filters, GenderFilter } from '$lib/ranking/types';
	import { getTranslation } from '$lib/translations';
	import { DIMENSIONS } from './dimensions';

	let {
		settings = $bindable(),
		filters = $bindable(),
		lang,
		customised,
		onreset
	}: {
		settings: Settings;
		filters: Filters;
		lang: Language;
		/** Whether anything differs from the defaults (enables the reset button). */
		customised: boolean;
		onreset: () => void;
	} = $props();

	const t = $derived(getTranslation(lang).controls);

	const weightSum = $derived(DIMENSIONS.reduce((sum, d) => sum + settings.weights[d], 0));
	const share = (w: number) => (weightSum ? Math.round((100 * w) / weightSum) : 0);

	// The 0–1 settings are edited as percentages.
	const fractions = ['eraCorrection', 'fieldDepth'] as const;
	const genders: GenderFilter[] = ['all', 'm', 'f'];

	const muted = 'text-xs text-neutral-500 dark:text-neutral-400';
</script>

<div class="text-sm">
	<div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
		<fieldset class="space-y-3">
			<legend class="mb-1 font-medium">{t.weights}</legend>
			<p class={muted}>{t.weightsHelp}</p>
			{#each DIMENSIONS as dim (dim)}
				<div>
					<label class="flex justify-between gap-2" for="w-{dim}" title={t.dimensions[dim].help}>
						<span>{t.dimensions[dim].label}</span>
						<span class="text-neutral-500 tabular-nums dark:text-neutral-400">
							{share(settings.weights[dim])}%
						</span>
					</label>
					<input
						id="w-{dim}"
						type="range"
						min="0"
						max="100"
						bind:value={settings.weights[dim]}
						class="w-full accent-neutral-700 dark:accent-neutral-300"
						aria-describedby="w-{dim}-help"
					/>
					<p id="w-{dim}-help" class="sr-only">{t.dimensions[dim].help}</p>
				</div>
			{/each}
		</fieldset>

		<fieldset class="space-y-3">
			<legend class="mb-1 font-medium">{t.adjustments}</legend>
			<div>
				<label for="peak-balance">{t.peakBalance.label}</label>
				<input
					id="peak-balance"
					type="range"
					min="0"
					max="100"
					value={Math.round(settings.peakBalance * 100)}
					oninput={(e) => (settings.peakBalance = e.currentTarget.valueAsNumber / 100)}
					class="w-full accent-neutral-700 dark:accent-neutral-300"
					aria-describedby="peak-balance-help"
				/>
				<div class="flex justify-between {muted}">
					<span>{t.peakBalance.longevity}</span>
					<span>{t.peakBalance.peak}</span>
				</div>
				<p id="peak-balance-help" class="mt-1 {muted}">{t.peakBalance.help}</p>
			</div>
			{#each fractions as key (key)}
				<div>
					<label class="flex justify-between" for={key}>
						<span>{t[key].label}</span>
						<span class="text-neutral-500 tabular-nums dark:text-neutral-400">
							{Math.round(settings[key] * 100)}%
						</span>
					</label>
					<input
						id={key}
						type="range"
						min="0"
						max="100"
						value={Math.round(settings[key] * 100)}
						oninput={(e) => (settings[key] = e.currentTarget.valueAsNumber / 100)}
						class="w-full accent-neutral-700 dark:accent-neutral-300"
						aria-describedby="{key}-help"
					/>
					<p id="{key}-help" class={muted}>{t[key].help}</p>
				</div>
			{/each}
		</fieldset>

		<fieldset class="space-y-3">
			<legend class="mb-1 font-medium">{t.filters}</legend>
			<div class="flex gap-1" role="radiogroup" aria-label={t.gender.label}>
				{#each genders as g (g)}
					<label
						class="flex-1 cursor-pointer rounded border border-neutral-300 px-2 py-1 text-center has-checked:border-neutral-900 has-checked:font-medium dark:border-neutral-700 dark:has-checked:border-neutral-100"
					>
						<input
							type="radio"
							name="gender"
							value={g}
							bind:group={filters.gender}
							class="sr-only"
						/>
						{t.gender[g]}
					</label>
				{/each}
			</div>
			<label class="flex items-start gap-2">
				<input type="checkbox" bind:checked={filters.regional} class="mt-0.5" />
				<span>
					{t.regional.label}
					<span class="block {muted}">{t.regional.help}</span>
				</span>
			</label>
		</fieldset>
	</div>
	<div class="mt-6 flex justify-end">
		<button
			type="button"
			onclick={onreset}
			disabled={!customised}
			class="rounded border border-neutral-300 px-3 py-1.5 hover:bg-neutral-100 disabled:opacity-40 disabled:hover:bg-transparent dark:border-neutral-700 dark:hover:bg-neutral-800"
		>
			{t.resetDefaults}
		</button>
	</div>
</div>
