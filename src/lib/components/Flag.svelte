<script lang="ts">
	import { flagUrl } from '$lib/flags';

	let { code, name }: { code: string; name: string } = $props();

	const url = $derived(flagUrl(code));
</script>

<!-- States that no longer exist (URS, GDR…) have no flag file: show the IOC code instead. -->
{#if url}
	<img
		src={url}
		alt={name}
		title={name}
		width="20"
		height="15"
		class="inline-block h-[0.75rem] w-4 rounded-[1px] align-baseline ring-1 ring-black/10 dark:ring-white/10"
	/>
{:else}
	<abbr
		title={name}
		class="text-[0.7rem] font-medium tracking-tight text-neutral-500 no-underline dark:text-neutral-400"
	>
		{code}
	</abbr>
{/if}
