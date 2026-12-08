<script lang="ts">
	/** A type-to-find field above a list: filters as you type, Escape clears it. */
	import { Icon, MagnifyingGlass, XMark } from 'svelte-hero-icons';

	let {
		value = $bindable(),
		placeholder,
		clearLabel,
		class: className = ''
	}: { value: string; placeholder: string; clearLabel: string; class?: string } = $props();
</script>

<div class="relative {className}">
	<Icon
		src={MagnifyingGlass}
		class="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-neutral-400"
	/>
	<input
		type="search"
		bind:value
		{placeholder}
		aria-label={placeholder}
		onkeydown={(e) => e.key === 'Escape' && (value = '')}
		class="block w-full rounded border border-neutral-300 bg-transparent py-1.5 pr-8 pl-8 text-sm text-neutral-900 placeholder-neutral-500 focus:border-neutral-900 focus:outline-none dark:border-neutral-700 dark:text-neutral-100 dark:placeholder-neutral-400 dark:focus:border-neutral-200 [&::-webkit-search-cancel-button]:hidden"
	/>
	{#if value}
		<button
			type="button"
			onclick={() => (value = '')}
			aria-label={clearLabel}
			class="absolute top-1/2 right-2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
		>
			<Icon src={XMark} class="size-4" />
		</button>
	{/if}
</div>
