<script lang="ts">
	/**
	 * Sign in with Google, or with a six-digit code sent by email (which creates the account).
	 * Afterwards the visitor goes back to the page that sent them here.
	 */
	import { afterNavigate, goto } from '$app/navigation';
	import { page } from '$app/state';
	import { authClient } from '$lib/auth/client';
	import { EMAIL_SIGNIN } from '$app/env/public';
	import PageHead from '$lib/components/layout/PageHead.svelte';
	import { button, errorText, input, primaryButton } from '$lib/components/ui/formStyles';
	import { language } from '$lib/stores/language.svelte';
	import { session } from '$lib/stores/session.svelte';
	import { format, getTranslation } from '$lib/translations';

	const t = $derived(getTranslation(language.current).signin);

	// Where to go afterwards: the page the visitor came from on this site, else their account.
	let returnTo = $state('/account');
	afterNavigate(({ from }) => {
		// `from.url` is null after a server redirect (e.g. /account when signed out).
		const url = from?.url;
		if (url && url.pathname !== '/signin') returnTo = url.pathname + url.search;
	});

	let email = $state('');
	let code = $state('');
	let step = $state<'email' | 'code'>('email');
	let busy = $state(false);
	// Google sends a refused sign-in back here with `?error=…` (e.g. `banned`).
	const googleError = $derived(page.url.searchParams.get('error'));
	let problem = $state<string | null>(null);
	const shown = $derived(
		problem ?? (googleError ? (googleError === 'banned' ? t.blocked : t.failed) : null)
	);

	// Already signed in (e.g. after the Google redirect, or a second tab): nothing to do here.
	$effect(() => {
		if (session.loaded && session.user) goto(returnTo, { replaceState: true });
	});

	async function google() {
		problem = null;
		await authClient.signIn.social({
			provider: 'google',
			callbackURL: returnTo,
			errorCallbackURL: '/signin'
		});
	}

	/** What to tell the visitor about a refused request from Better Auth. */
	function explain(error: { status?: number; code?: string }, otherwise: string): string {
		if (error.code === 'BANNED_USER') return t.blocked;
		// Three wrong codes: this one is dead, a new one is needed.
		if (error.code === 'TOO_MANY_ATTEMPTS') return t.locked;
		if (error.status === 429) return t.tooMany;
		return otherwise;
	}

	async function sendCode(event: SubmitEvent) {
		event.preventDefault();
		busy = true;
		problem = null;
		const { error } = await authClient.emailOtp.sendVerificationOtp({
			email: email.trim(),
			type: 'sign-in'
		});
		busy = false;
		if (error) problem = explain(error, t.sendFailed);
		else step = 'code';
	}

	async function verify(event: SubmitEvent) {
		event.preventDefault();
		busy = true;
		problem = null;
		const { error } = await authClient.signIn.emailOtp({
			email: email.trim(),
			otp: code.trim()
		});
		busy = false;
		if (error) {
			problem = explain(error, t.wrongCode);
			return;
		}
		await session.load();
	}
</script>

<PageHead title={t.title} noindex />

<main class="mx-auto max-w-md px-4 py-8">
	<h1 class="text-2xl font-bold tracking-tight sm:text-3xl">{t.title}</h1>
	<p class="mt-3 text-sm text-neutral-600 dark:text-neutral-400">{t.intro}</p>
	<ul class="mt-2 list-disc space-y-1 pl-5 text-sm text-neutral-600 dark:text-neutral-400">
		{#each t.benefits as benefit (benefit)}
			<li>{benefit}</li>
		{/each}
	</ul>
	<p class="mt-2 text-xs text-neutral-500 dark:text-neutral-400">{t.emailOnly}</p>

	<button type="button" class="{primaryButton} mt-6 w-full py-2" onclick={google}>
		{t.google}
	</button>

	<!-- Code sign-in only when EMAIL_SIGNIN=on (src/env.ts); otherwise Google only. -->
	{#if EMAIL_SIGNIN}
		<p class="mt-6 text-center text-sm text-neutral-500 dark:text-neutral-400">{t.or}</p>

		{#if step === 'email'}
			<form class="mt-3 space-y-3" onsubmit={sendCode}>
				<label class="block text-sm">
					<span class="mb-1 block">{t.email}</span>
					<input class={input} type="email" autocomplete="email" required bind:value={email} />
				</label>
				<button type="submit" class="{button} w-full py-2" disabled={busy}>
					{busy ? t.sending : t.sendCode}
				</button>
			</form>
		{:else}
			<form class="mt-3 space-y-3" onsubmit={verify}>
				<p class="text-sm">{format(t.codeSent, { email: email.trim() })}</p>
				<label class="block text-sm">
					<span class="mb-1 block">{t.code}</span>
					<input
						class="{input} tracking-widest"
						inputmode="numeric"
						autocomplete="one-time-code"
						pattern={'[0-9]{6}'}
						maxlength="6"
						required
						bind:value={code}
					/>
				</label>
				<button type="submit" class="{primaryButton} w-full py-2" disabled={busy}>
					{t.verify}
				</button>
				<button
					type="button"
					class="text-sm underline hover:no-underline"
					onclick={() => {
						step = 'email';
						code = '';
						problem = null;
					}}
				>
					{t.otherEmail}
				</button>
			</form>
		{/if}
	{/if}

	{#if shown}
		<p class="{errorText} mt-4" role="alert">{shown}</p>
	{/if}

	<p class="mt-8 text-xs text-neutral-500 dark:text-neutral-400">
		{#each t.accept.split(/(\{terms\}|\{privacy\})/) as part, i (i)}{#if part === '{terms}'}<a
					href="/terms"
					class="underline hover:no-underline"
				>
					{t.termsLink}
				</a>{:else if part === '{privacy}'}<a href="/privacy" class="underline hover:no-underline">
					{t.privacyLink}
				</a>{:else}{part}{/if}{/each}
	</p>
</main>
