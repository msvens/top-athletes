<script lang="ts">
	/**
	 * A switch with a label. Ported from msvens/chess (`ui/Toggle`).
	 *
	 * A real checkbox kept visually hidden (`sr-only peer`) rather than a div with
	 * a click handler, so it is keyboard-operable and announced correctly; the
	 * visible switch is drawn from the checkbox's `peer` state.
	 */
	interface ToggleProps {
		checked: boolean;
		onChange: (checked: boolean) => void;
		label: string;
		class?: string;
	}

	let { checked, onChange, label, class: cls = '' }: ToggleProps = $props();
</script>

<label class="flex cursor-pointer items-center gap-2 select-none {cls}">
	<div class="relative">
		<input
			type="checkbox"
			{checked}
			onchange={(e) => onChange(e.currentTarget.checked)}
			class="peer sr-only"
		/>
		<div
			class="peer h-5 w-9 rounded-full bg-neutral-200 peer-checked:bg-neutral-700 peer-focus:ring-2 peer-focus:ring-neutral-500 peer-focus:ring-offset-2 peer-focus:outline-none after:absolute after:top-[2px] after:left-[2px] after:h-4 after:w-4 after:rounded-full after:border after:border-neutral-300 after:bg-white after:transition-all after:content-[''] peer-checked:after:translate-x-full peer-checked:after:border-white dark:bg-neutral-700 dark:peer-checked:bg-neutral-300 dark:peer-focus:ring-offset-neutral-950"
		></div>
	</div>
	<!-- Small on phones, level with the dropdowns there. -->
	<span
		class="text-xs transition-colors md:text-sm {checked
			? 'font-medium text-neutral-900 dark:text-neutral-200'
			: 'text-neutral-500 dark:text-neutral-400'}"
	>
		{label}
	</span>
</label>
