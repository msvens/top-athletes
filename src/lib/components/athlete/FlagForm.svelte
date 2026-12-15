<script lang="ts">
	/**
	 * The report form for one section of an athlete, shown in place while its flag is open. Sends a
	 * fact-error report about the athlete and the section; signed out, it offers sign-in instead.
	 */
	import { button, errorText, input, primaryButton } from '$lib/components/ui/formStyles';
	import { FEEDBACK_MAX_LENGTH, type FeedbackSection } from '$lib/model/feedback';
	import { language } from '$lib/stores/language.svelte';
	import { feedbackHint } from '$lib/stores/feedbackHint.svelte';
	import { sectionFlag } from '$lib/stores/sectionFlag.svelte';
	import { session } from '$lib/stores/session.svelte';
	import { getTranslation } from '$lib/translations';

	let { slug, section }: { slug: string; section: FeedbackSection } = $props();

	const t = $derived(getTranslation(language.current).flag);

	let body = $state('');
	let sending = $state(false);
	let sent = $state(false);
	let problem = $state<string | null>(null);

	// Closed, the form starts over: a new report next time, not the last one's thanks.
	$effect(() => {
		if (sectionFlag.open !== section) {
			sent = false;
			problem = null;
		}
	});

	async function send(event: SubmitEvent) {
		event.preventDefault();
		sending = true;
		problem = null;
		const res = await fetch('/api/feedback', {
			method: 'POST',
			headers: { 'content-type': 'application/json', accept: 'application/json' },
			body: JSON.stringify({ kind: 'fact-error', athleteSlug: slug, section, body })
		}).catch(() => null);
		sending = false;
		if (res?.ok) {
			sent = true;
			body = '';
			feedbackHint.dismiss();
		} else problem = res?.status === 429 ? t.limit : t.failed;
	}
</script>

{#if sectionFlag.open === section}
	<div class="mt-2 rounded border border-neutral-200 p-3 text-sm dark:border-neutral-800">
		{#if !session.user}
			<a href="/signin" class="underline hover:no-underline">{t.signIn}</a>
		{:else if sent}
			<p role="status">{t.sent}</p>
		{:else}
			<form class="space-y-2" onsubmit={send}>
				<label class="block">
					<span class="mb-1 block font-medium">{t.prompt}</span>
					<textarea
						class="{input} min-h-24"
						required
						maxlength={FEEDBACK_MAX_LENGTH}
						bind:value={body}></textarea>
				</label>
				<div class="flex gap-2">
					<button type="submit" class={primaryButton} disabled={sending || !body.trim()}>
						{sending ? t.sending : t.send}
					</button>
					<button type="button" class={button} onclick={() => sectionFlag.close()}>
						{t.cancel}
					</button>
				</div>
				{#if problem}<p class={errorText} role="alert">{problem}</p>{/if}
			</form>
		{/if}
	</div>
{/if}
