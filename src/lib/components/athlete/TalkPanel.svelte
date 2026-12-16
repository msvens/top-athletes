<script lang="ts">
	/**
	 * "What people say": the reasons behind the higher/lower votes, grouped by direction, without
	 * names. Full width under the athlete's header (a phone's header column is too narrow); opened
	 * by the label beside the vote buttons. Signed out, it ends with a way in.
	 */
	import { ArrowDown, ArrowUp, Icon } from 'svelte-hero-icons';
	import { localeOf } from '$lib/i18n';
	import { VOTE_DIRECTIONS } from '$lib/model/feedback';
	import { language } from '$lib/stores/language.svelte';
	import { session } from '$lib/stores/session.svelte';
	import { talk } from '$lib/stores/talk.svelte';
	import { getTranslation } from '$lib/translations';

	const lang = $derived(language.current);
	const t = $derived(getTranslation(lang).talk);
	const date = $derived(new Intl.DateTimeFormat(localeOf(lang), { dateStyle: 'medium' }));
	const directionIcon = { higher: ArrowUp, lower: ArrowDown } as const;
</script>

{#if talk.open}
	<section class="mt-4 rounded border border-neutral-200 p-3 dark:border-neutral-800">
		<h2 class="text-sm font-semibold">{t.whatPeopleSay}</h2>
		{#if talk.reasons.length === 0}
			<p class="mt-1 text-xs text-neutral-500">{t.noneYet}</p>
		{/if}
		{#each VOTE_DIRECTIONS as direction (direction)}
			{@const said = talk.reasons.filter((r) => r.direction === direction)}
			{#if said.length}
				<h3 class="mt-2 flex items-center gap-1 text-xs font-medium">
					<Icon src={directionIcon[direction]} class="h-3.5 w-3.5" aria-hidden="true" />
					{t.vote[direction]} ({said.length})
				</h3>
				<ul class="mt-1 space-y-1">
					{#each said as r, i (i)}
						<li class="text-sm text-neutral-700 dark:text-neutral-300">
							“{r.reason}”
							<span class="text-xs text-neutral-500"> · {date.format(new Date(r.updatedAt))}</span>
						</li>
					{/each}
				</ul>
			{/if}
		{/each}
		{#if !session.user}
			<p class="mt-3 text-xs">
				<a href="/signin" class="underline hover:no-underline">{t.addYourView}</a>
			</p>
		{/if}
	</section>
{/if}
