<script lang="ts">
	/**
	 * "Should rank higher / lower" under the athlete's rank, with a required reason. Beside it the
	 * public label ("Debated · 12 votes"); signed-in visitors can open what people say (no names).
	 * The admin also sees the exact totals. A signal, never a lever: nothing here moves the rank.
	 */
	import { ArrowDown, ArrowUp, Flag, Icon, XMark } from 'svelte-hero-icons';
	import { button, errorText, input, primaryButton } from '$lib/components/ui/formStyles';
	import { localeOf } from '$lib/i18n';
	import {
		VOTE_DIRECTIONS,
		VOTE_REASON,
		type TalkLabel,
		type VoteDirection
	} from '$lib/model/feedback';
	import { language } from '$lib/stores/language.svelte';
	import { feedbackHint } from '$lib/stores/feedbackHint.svelte';
	import { session } from '$lib/stores/session.svelte';
	import { format, getTranslation } from '$lib/translations';

	let { slug }: { slug: string } = $props();

	const lang = $derived(language.current);
	const t = $derived(getTranslation(lang).talk);
	const date = $derived(new Intl.DateTimeFormat(localeOf(lang), { dateStyle: 'medium' }));

	interface Mine {
		direction: VoteDirection;
		reason: string;
	}
	interface Reason {
		direction: VoteDirection;
		reason: string;
		updatedAt: string;
	}

	let label = $state<{ label: TalkLabel | null; count: number } | null>(null);
	let mine = $state<Mine | null>(null);
	let reasons = $state<Reason[]>([]);
	let totals = $state<{ higher: number; lower: number } | null>(null);

	// The open form: the direction being voted, with the reason being written.
	let editing = $state<VoteDirection | null>(null);
	let reason = $state('');
	let saving = $state(false);
	let problem = $state<string | null>(null);
	let showReasons = $state(false);

	async function getJson<T>(url: string): Promise<T | null> {
		const res = await fetch(url, { headers: { accept: 'application/json' } }).catch(() => null);
		return res?.ok ? ((await res.json()) as T) : null;
	}

	async function refresh(current: string, signedIn: boolean) {
		label = await getJson(`/api/public/votes/${current}`);
		if (!signedIn) {
			mine = null;
			reasons = [];
			totals = null;
			return;
		}
		const data = await getJson<{ mine: Mine | null; reasons: Reason[]; totals: typeof totals }>(
			`/api/votes/${current}`
		);
		mine = data?.mine ?? null;
		reasons = data?.reasons ?? [];
		totals = data?.totals ?? null;
	}

	$effect(() => {
		const signedIn = !!session.user;
		editing = null;
		showReasons = false;
		refresh(slug, signedIn);
	});

	function start(direction: VoteDirection) {
		editing = direction;
		reason = mine?.direction === direction ? mine.reason : '';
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
		await refresh(slug, true);
	}

	async function withdraw() {
		await fetch(`/api/votes/${slug}`, {
			method: 'DELETE',
			headers: { accept: 'application/json' }
		}).catch(() => null);
		await refresh(slug, true);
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
					class={mine?.direction === direction || editing === direction ? chosen : plain}
					aria-pressed={mine?.direction === direction}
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
		{#if totals}
			<span class="text-xs text-neutral-500 tabular-nums dark:text-neutral-400">
				▲ {totals.higher} · ▼ {totals.lower}
			</span>
		{/if}
	</div>

	{#if feedbackHint.visible && !mine && !editing}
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

	{#if mine && !editing}
		<p class="text-xs text-neutral-600 dark:text-neutral-400">
			{format(t.yours, { direction: t.vote[mine.direction].toLowerCase() })}: “{mine.reason}”
			<button
				type="button"
				class="underline hover:no-underline"
				onclick={() => start(mine!.direction)}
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

	{#if label?.label || (session.user && reasons.length)}
		<div>
			{#if session.user}
				<button
					type="button"
					class="text-xs underline hover:no-underline"
					aria-expanded={showReasons}
					onclick={() => (showReasons = !showReasons)}
				>
					{label?.label
						? `${t.labels[label.label]} · ${format(t.votes, { n: label.count })}`
						: t.whatPeopleSay}
				</button>
			{:else if label?.label}
				<a href="/signin" class="text-xs underline hover:no-underline" title={t.signInToRead}>
					{t.labels[label.label]} · {format(t.votes, { n: label.count })}
				</a>
			{/if}
		</div>
	{/if}

	{#if showReasons}
		<section class="rounded border border-neutral-200 p-3 dark:border-neutral-800">
			<h2 class="text-sm font-semibold">{t.whatPeopleSay}</h2>
			{#if reasons.length === 0}
				<p class="mt-1 text-xs text-neutral-500">{t.noneYet}</p>
			{/if}
			{#each VOTE_DIRECTIONS as direction (direction)}
				{@const said = reasons.filter((r) => r.direction === direction)}
				{#if said.length}
					<h3 class="mt-2 flex items-center gap-1 text-xs font-medium">
						<Icon src={directionIcon[direction]} class="h-3.5 w-3.5" aria-hidden="true" />
						{t.vote[direction]} ({said.length})
					</h3>
					<ul class="mt-1 space-y-1">
						{#each said as r, i (i)}
							<li class="text-xs text-neutral-700 dark:text-neutral-300">
								“{r.reason}”
								<span class="text-neutral-500"> · {date.format(new Date(r.updatedAt))}</span>
							</li>
						{/each}
					</ul>
				{/if}
			{/each}
		</section>
	{/if}
</div>
