<script lang="ts">
	import SelectableList from '$lib/components/ui/SelectableList.svelte';
	import Toggle from '$lib/components/ui/Toggle.svelte';
	import { inertLevers } from '$lib/model/levers';
	import { matchingPreset, PRESETS } from '$lib/model/presets';
	import type { Dimension } from '$lib/model/score';
	import { DEFAULT_SETTINGS, type Settings } from '$lib/model/settings';
	import type { Filters } from '$lib/ranking/types';
	import { language } from '$lib/stores/language.svelte';
	import { format, getTranslation } from '$lib/translations';
	import { DIMENSIONS } from './dimensions';

	let {
		settings = $bindable(),
		filters = $bindable(),
		customised,
		onreset
	}: {
		settings: Settings;
		filters: Filters;
		/** Whether anything differs from the defaults (enables the reset button). */
		customised: boolean;
		onreset: () => void;
	} = $props();

	const lang = $derived(language.current);
	const t = $derived(getTranslation(lang).controls);

	const weightSum = $derived(DIMENSIONS.reduce((sum, d) => sum + settings.weights[d], 0));
	const share = (w: number) => (weightSum ? Math.round((100 * w) / weightSum) : 0);
	const inert = $derived(inertLevers(settings));
	const activePreset = $derived(matchingPreset(settings));

	// A weight switched off remembers its value, so switching it back on restores it.
	const previous: Partial<Record<Dimension, number>> = {};
	function setWeightOn(dim: Dimension, on: boolean) {
		if (on) {
			settings.weights[dim] = previous[dim] || DEFAULT_SETTINGS.weights[dim] || 50;
		} else {
			previous[dim] = settings.weights[dim];
			settings.weights[dim] = 0;
		}
	}

	// "Custom" is shown, not selectable, when the settings match no preset.
	const CUSTOM = 'custom';
	const presetItems = $derived([
		...PRESETS.map((p) => ({
			id: p.id,
			label: t.preset[p.id].label,
			subtitle: t.preset[p.id].hint
		})),
		...(activePreset ? [] : [{ id: CUSTOM, label: t.customPreset }])
	]);

	function applyPreset(next: Settings) {
		settings = structuredClone(next);
	}

	// Era correction and field depth are switches: full strength or none.
	const switches = ['eraCorrection', 'fieldDepth'] as const;

	const muted = 'text-xs text-neutral-500 dark:text-neutral-400';
</script>

<div class="text-sm">
	<div class="mb-6">
		<p class="mb-2 font-medium">{t.presets}</p>
		<!-- Phones: one dropdown line, like the filters above. -->
		<div class="md:hidden">
			<SelectableList
				variant="dropdown"
				items={presetItems}
				selectedId={activePreset ?? CUSTOM}
				onSelect={(id) => {
					const preset = PRESETS.find((p) => p.id === id);
					if (preset) applyPreset(preset.settings);
				}}
				placeholder={t.customPreset}
				density="compact"
			/>
		</div>
		<!-- Wider screens: all presets visible as buttons. -->
		<div class="hidden flex-wrap gap-2 md:flex">
			{#each PRESETS as preset (preset.id)}
				<button
					type="button"
					onclick={() => applyPreset(preset.settings)}
					title={t.preset[preset.id].hint}
					aria-pressed={activePreset === preset.id}
					class="rounded-full border px-3 py-1 text-xs transition-colors {activePreset === preset.id
						? 'border-neutral-900 bg-neutral-900 text-white dark:border-neutral-100 dark:bg-neutral-100 dark:text-neutral-900'
						: 'border-neutral-300 hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800'}"
				>
					{t.preset[preset.id].label}
				</button>
			{/each}
		</div>
	</div>
	<div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
		<fieldset class="space-y-3">
			<legend class="mb-1 font-medium">{t.weights}</legend>
			<p class={muted}>{t.weightsHelp}</p>
			{#each DIMENSIONS as dim (dim)}
				{@const on = settings.weights[dim] > 0}
				<div>
					<div class="flex items-center justify-between gap-2" title={t.dimensions[dim].help}>
						<Toggle
							checked={on}
							onChange={(next) => setWeightOn(dim, next)}
							label={t.dimensions[dim].label}
						/>
						<span class="text-neutral-500 tabular-nums dark:text-neutral-400">
							{on ? `${share(settings.weights[dim])}%` : t.off}
						</span>
					</div>
					<input
						id="w-{dim}"
						type="range"
						min="0"
						max="100"
						bind:value={settings.weights[dim]}
						aria-label={t.dimensions[dim].label}
						class="mt-1 w-full accent-neutral-700 dark:accent-neutral-300 {on ? '' : 'opacity-40'}"
						aria-describedby="w-{dim}-help"
					/>
					<p id="w-{dim}-help" class="sr-only">{t.dimensions[dim].help}</p>
				</div>
			{/each}
		</fieldset>

		<fieldset class="space-y-3">
			<legend class="mb-1 font-medium">{t.adjustments}</legend>
			<div class={inert.has('peakBalance') ? 'opacity-50' : ''}>
				<label for="peak-balance">{t.peakBalance.label}</label>
				<!-- Peak on the left, as the label reads; the stored value is the peak share. -->
				<input
					id="peak-balance"
					type="range"
					min="0"
					max="100"
					value={Math.round((1 - settings.peakBalance) * 100)}
					oninput={(e) => (settings.peakBalance = 1 - e.currentTarget.valueAsNumber / 100)}
					class="w-full accent-neutral-700 dark:accent-neutral-300"
					aria-describedby="peak-balance-help"
				/>
				<div class="flex justify-between {muted}">
					<span>{t.peakBalance.peak}</span>
					<span>{t.peakBalance.longevity}</span>
				</div>
				<p class="mt-1 text-xs tabular-nums">
					{format(t.split, {
						peak: Math.round(settings.peakBalance * 100),
						longevity: Math.round((1 - settings.peakBalance) * 100)
					})}
				</p>
				<p id="peak-balance-help" class="mt-1 {muted}">
					{inert.has('peakBalance') ? t.noEffect : t.peakBalance.help}
				</p>
			</div>
			{#each switches as key (key)}
				<div class={inert.has(key) ? 'opacity-50' : ''}>
					<Toggle
						checked={settings[key] > 0}
						onChange={(on) => (settings[key] = on ? 1 : 0)}
						label={t[key].label}
					/>
					<p class="mt-1 {muted}">{t[key].help}</p>
					{#if inert.has(key)}
						<p class="mt-0.5 {muted} italic">{t.noEffect}</p>
					{/if}
				</div>
			{/each}
		</fieldset>

		<fieldset class="space-y-3">
			<legend class="mb-1 font-medium">{t.filters}</legend>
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
