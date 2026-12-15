<script lang="ts">
	/**
	 * The small flag beside a section: opens that section's report form (FlagForm). It darkens when
	 * the pointer is over its section (the nearest `group/flag`), so it wakes up where you read.
	 */
	import { Flag, Icon } from 'svelte-hero-icons';
	import type { FeedbackSection } from '$lib/model/feedback';
	import { language } from '$lib/stores/language.svelte';
	import { sectionFlag } from '$lib/stores/sectionFlag.svelte';
	import { format, getTranslation } from '$lib/translations';

	let { section }: { section: FeedbackSection } = $props();

	const t = $derived(getTranslation(language.current));
	const label = $derived(format(t.flag.label, { section: t.sections[section] }));
	const open = $derived(sectionFlag.open === section);
</script>

<button
	type="button"
	title={label}
	aria-label={label}
	aria-expanded={open}
	class={open
		? 'inline-flex shrink-0 items-center rounded p-1 text-neutral-900 dark:text-neutral-100'
		: 'inline-flex shrink-0 items-center rounded p-1 text-neutral-400 group-hover/flag:text-neutral-700 hover:text-neutral-900 dark:text-neutral-500 dark:group-hover/flag:text-neutral-300 dark:hover:text-neutral-100'}
	onclick={(event) => {
		// Inside a <summary> (the career story), a click would also fold the section.
		event.preventDefault();
		event.stopPropagation();
		sectionFlag.toggle(section);
	}}
>
	<Icon src={Flag} class="h-4 w-4" aria-hidden="true" />
</button>
