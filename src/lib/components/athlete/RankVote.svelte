<script lang="ts">
	/**
	 * "Should rank higher / lower" under the athlete's rank, with a required reason. Beside it the
	 * public label ("Debated · 12 votes"), which opens what people say (TalkPanel, full width under
	 * the header; the data is shared through the talk store).
	 * The admin also sees the exact totals. A signal, never a lever: nothing here moves the rank.
	 */
	import { ArrowDown, ArrowUp, Flag, Icon, XMark } from 'svelte-hero-icons';
	import { button, errorText, input, primaryButton } from '$lib/components/ui/formStyles';
	import { VOTE_DIRECTIONS, VOTE_REASON, type VoteDirection } from '$lib/model/feedback';
	import { language } from '$lib/stores/language.svelte';
	import { feedbackHint } from '$lib/stores/feedbackHint.svelte';
	import { session } from '$lib/stores/session.svelte';
	import { talk } from '$lib/stores/talk.svelte';
	import { format, getTranslation } from '$lib/translations';

	let { slug }: { slug: string } = $props();

	const lang = $derived(language.current);
	const t = $derived(getTranslation(lang).talk);

	// The open form: the direction being voted, with the reason being written.
	let editing = $state<VoteDirection | null>(null);
	let reason = $state('');
	let saving = $state(false);
	let problem = $state<string | null>(null);

	$effect(() => {
		const signedIn = !!session.user;
		editing = null;
		talk.load(slug, signedIn);
	});

	function start(direction: VoteDirection) {
		editing = direction;
		const own = talk.mine;
		reason = own?.direction === direction ? own.reason : '';
		problem = null;
	}

	const missing = $derived(Math.max(0, VOTE_REASON.min - reason.trim().length));

	async function save(event: SubmitEvent) {
		event.preventDefault();
		if (!editing) return;
		saving = true;
		problem = null;
		const res = await fetch(`/api/votes/${slug}`, {
			method: 'PUT',
			headers: { 'content-type': 'application/json', accept: 'application/json' },
			body: JSON.stringify({ direction: editing, reason })
		}).catch(() => null);
		saving = false;
		if (!res?.ok) {
			problem = res?.status === 429 ? t.limit : t.failed;
			return;
		}
		editing = null;
		feedbackHint.dismiss();
		await talk.load(slug, true);
	}

	async function withdraw() {
		await fetch(`/api/votes/${slug}`, {
			method: 'DELETE',
			headers: { accept: 'application/json' }
		}).catch(() => null);
		await talk.load(slug, true);
	}

	const directionIcon = { higher: ArrowUp, lower: ArrowDown } as const;
	const chosen =
		'inline-flex items-center gap-1 rounded border border-neutral-900 bg-neutral-900 px-2 py-1 text-xs text-white dark:border-neutral-100 dark:bg-neutral-100 dark:text-neutral-900';
	const plain =
		'inline-flex items-center gap-1 rounded border border-neutral-300 px-2 py-1 text-xs hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800';
</script>

<div class="mt-3 space-y-2 text-sm">
	<div class="flex flex-wrap items-center gap-2">
		{#each VOTE_DIRECTIONS as direction (direction)}
			{#if session.user}
				<button
					type="button"
					class={talk.mine?.direction === direction || editing === direction ? chosen : plain}
					aria-pressed={talk.mine?.direction === direction}
					onclick={() => start(direction)}
				>
					<Icon src={directionIcon[direction]} class="h-3.5 w-3.5" aria-hidden="true" />
					{t.vote[direction]}
				</button>
			{:else}
				<a href="/signin" class={plain} title={t.signIn}>
					<Icon src={directionIcon[direction]} class="h-3.5 w-3.5" aria-hidden="true" />
					{t.vote[direction]}
				</a>
			{/if}
		{/each}
		{#if talk.totals}
			<span class="text-xs text-neutral-500 tabular-nums dark:text-neutral-400">
				▲ {talk.totals.higher} · ▼ {talk.totals.lower}
			</span>
		{/if}
	</div>

	{#if feedbackHint.visible && !talk.mine && !editing}
		<!-- Until the visitor has used it: what can be done here, then never again. -->
		<p class="flex items-start gap-2 text-xs text-neutral-500 dark:text-neutral-400">
			<span>
				{t.hintRank}
				{#each t.hintFlag.split('{flag}') as part, i (i)}{#if i > 0}<Icon
							src={Flag}
							class="inline h-3.5 w-3.5 align-text-bottom"
							aria-label="⚑"
						/>{/if}{part}{/each}
			</span>
			<button
				type="button"
				class="shrink-0 rounded p-0.5 hover:text-neutral-900 dark:hover:text-neutral-100"
				title={t.hintClose}
				aria-label={t.hintClose}
				onclick={() => feedbackHint.dismiss()}
			>
				<Icon src={XMark} class="h-3.5 w-3.5" aria-hidden="true" />
			</button>
		</p>
	{/if}

	{#if talk.mine && !editing}
		<p class="text-xs text-neutral-600 dark:text-neutral-400">
			{format(t.yours, { direction: t.vote[talk.mine.direction].toLowerCase() })}: “{talk.mine
				.reason}”
			<button
				type="button"
				class="underline hover:no-underline"
				onclick={() => talk.mine && start(talk.mine.direction)}
			>
				{t.change}
			</button>
			·
			<button type="button" class="underline hover:no-underline" onclick={withdraw}>
				{t.withdraw}
			</button>
		</p>
	{/if}

	{#if editing}
		<form class="space-y-2" onsubmit={save}>
			<label class="block">
				<span class="mb-1 block text-xs text-neutral-600 dark:text-neutral-400">{t.reason}</span>
				<textarea
					class="{input} min-h-20"
					required
					minlength={VOTE_REASON.min}
					maxlength={VOTE_REASON.max}
					placeholder={t.placeholder}
					bind:value={reason}></textarea>
			</label>
			<div class="flex flex-wrap items-center gap-2">
				<button type="submit" class={primaryButton} disabled={saving || missing > 0}>
					{t.send}
				</button>
				<button type="button" class={button} onclick={() => (editing = null)}>{t.cancel}</button>
				{#if missing > 0}
					<span class="text-xs text-neutral-500 dark:text-neutral-400">
						{format(t.needMore, { n: missing })}
					</span>
				{/if}
			</div>
			{#if problem}<p class={errorText} role="alert">{problem}</p>{/if}
		</form>
	{/if}

	{#if talk.label || talk.reasons.length}
		<div>
			<button
				type="button"
				class="text-xs underline hover:no-underline"
				aria-expanded={talk.open}
				onclick={() => talk.toggle()}
			>
				{talk.label
					? `${t.labels[talk.label]} · ${format(t.votes, { n: talk.count })}`
					: t.whatPeopleSay}
			</button>
		</div>
	{/if}
</div>
