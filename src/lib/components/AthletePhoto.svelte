<script lang="ts">
	let {
		slug,
		name,
		photo,
		size = 48,
		sizeClass
	}: {
		slug: string;
		name: string;
		photo: boolean;
		size?: number;
		/** Responsive size as Tailwind classes (e.g. `size-6 md:size-9`); replaces `size`. */
		sizeClass?: string;
	} = $props();

	const style = $derived(sizeClass ? undefined : `width: ${size}px; height: ${size}px`);

	// Initials as the fallback: first and last word, so "Babe Ruth" → "BR" and "Pelé" → "P".
	const initials = $derived(
		name
			.split(/\s+/)
			.filter((w, i, all) => i === 0 || i === all.length - 1)
			.map((w) => w[0])
			.join('')
			.toUpperCase()
	);
</script>

<!-- Decorative: the athlete's name is always printed next to it. -->
{#if photo}
	<img
		src="/athletes/{slug}/thumb.webp"
		alt=""
		width={size}
		height={size}
		loading="lazy"
		decoding="async"
		class="shrink-0 rounded-full bg-neutral-100 object-cover dark:bg-neutral-800 {sizeClass ?? ''}"
		{style}
	/>
{:else}
	<span
		aria-hidden="true"
		class="grid shrink-0 place-items-center rounded-full bg-neutral-200 font-medium text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300 {sizeClass
			? 'text-[0.6rem] md:text-xs'
			: 'text-sm'} {sizeClass ?? ''}"
		{style}
	>
		{initials}
	</span>
{/if}
