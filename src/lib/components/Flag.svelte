<script lang="ts">
	import { flagUrl } from '$lib/flags';

	let { code, name }: { code: string; name: string } = $props();

	const url = $derived(flagUrl(code));
</script>

<!-- States that no longer exist (URS, GDR…) have no flag file: show the IOC code instead. -->
{#if url}
	<!-- The 1px corner is the flag's own, the same in every theme. The ring lets a white flag show. -->
	<img
		src={url}
		alt={name}
		title={name}
		width="20"
		height="15"
		class="inline-block h-[0.75rem] w-4 rounded-[1px] align-baseline ring-1 ring-fg/10"
	/>
{:else}
	<abbr title={name} class="text-[0.7rem] font-medium tracking-tight text-fg-muted no-underline">
		{code}
	</abbr>
{/if}
