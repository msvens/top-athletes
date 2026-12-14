<script lang="ts">
	/**
	 * Send feedback: in general (`/feedback`) or about one athlete (`/feedback/<slug>`, where an
	 * error in the facts is the likely kind). Signed-in visitors only; the server limits each user
	 * to a few reports a day.
	 */
	import { page } from '$app/state';
	import PageHead from '$lib/components/layout/PageHead.svelte';
	import { errorText, input, primaryButton, button } from '$lib/components/ui/formStyles';
	import { FEEDBACK_KINDS, FEEDBACK_MAX_LENGTH, type FeedbackKind } from '$lib/model/feedback';
	import { dataset } from '$lib/stores/dataset.svelte';
	import { language } from '$lib/stores/language.svelte';
	import { session } from '$lib/stores/session.svelte';
	import { format, getTranslation } from '$lib/translations';

	const t = $derived(getTranslation(language.current).feedback);

	const slug = $derived(page.params.slug ?? null);
	const athleteName = $derived(
		slug ? (dataset.data?.athletes.find((a) => a.slug === slug)?.name ?? null) : null
	);

	// About an athlete, an error in the facts is the likely kind; the visitor can change it.
	let kind = $derived<FeedbackKind>(slug ? 'fact-error' : 'other');
	let body = $state('');
	let sending = $state(false);
	let sent = $state(false);
	let problem = $state<string | null>(null);

	async function send(event: SubmitEvent) {
		event.preventDefault();
		sending = true;
		problem = null;
		const res = await fetch('/api/feedback', {
			method: 'POST',
			headers: { 'content-type': 'application/json', accept: 'application/json' },
			body: JSON.stringify({ kind, athleteSlug: slug, body })
		}).catch(() => null);
		sending = false;
		if (res?.ok) {
			sent = true;
			body = '';
		} else problem = res?.status === 429 ? t.limit : t.failed;
	}
</script>

<PageHead title={athleteName ? format(t.titleAthlete, { name: athleteName }) : t.title} noindex />

<main class="mx-auto max-w-2xl px-4 py-8">
	<h1 class="text-2xl font-bold tracking-tight sm:text-3xl">
		{athleteName ? format(t.titleAthlete, { name: athleteName }) : t.title}
	</h1>
	<p class="mt-3 text-sm text-neutral-600 sm:text-base dark:text-neutral-400">{t.intro}</p>

	{#if !session.loaded}
		<!-- Waiting for the session, so a signed-in visitor never sees the sign-in link flash. -->
	{:else if !session.user}
		<p class="mt-6"><a href="/signin" class={primaryButton}>{t.signInFirst}</a></p>
	{:else if sent}
		<p class="mt-6 text-sm" role="status">
			{t.sent}
		</p>
		<p class="mt-4 flex gap-3">
			<button type="button" class={button} onclick={() => (sent = false)}>{t.another}</button>
			<a href="/account" class={button}>{getTranslation(language.current).navbar.account}</a>
		</p>
	{:else}
		<form class="mt-6 space-y-5" onsubmit={send}>
			<fieldset>
				<legend class="mb-2 text-sm font-medium">{t.kind}</legend>
				<div class="space-y-1.5">
					{#each FEEDBACK_KINDS as k (k)}
						<label class="flex items-center gap-2 text-sm">
							<input type="radio" name="kind" value={k} bind:group={kind} />
							{t.kinds[k]}
						</label>
					{/each}
				</div>
			</fieldset>
			<label class="block text-sm">
				<span class="mb-1 block font-medium">{t.body}</span>
				<textarea
					class="{input} min-h-40"
					required
					maxlength={FEEDBACK_MAX_LENGTH}
					placeholder={t.placeholder}
					bind:value={body}></textarea>
			</label>
			<button type="submit" class={primaryButton} disabled={sending || !body.trim()}>
				{sending ? t.sending : t.send}
			</button>
			{#if problem}
				<p class={errorText} role="alert">{problem}</p>
			{/if}
		</form>
	{/if}
</main>
