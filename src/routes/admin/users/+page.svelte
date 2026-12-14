<script lang="ts">
	/** Every user with their number of reports: ban, unban, delete (with a confirmation step). */
	import { enhance } from '$app/forms';
	import { button, dangerButton, errorText, inlineInput } from '$lib/components/ui/formStyles';
	import { localeOf } from '$lib/i18n';
	import { language } from '$lib/stores/language.svelte';
	import { format, getTranslation } from '$lib/translations';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	const lang = $derived(language.current);
	const t = $derived(getTranslation(lang).admin);
	const date = $derived(new Intl.DateTimeFormat(localeOf(lang), { dateStyle: 'medium' }));

	let confirmDelete = $state<string | null>(null);
</script>

{#if form?.error}
	<p class="{errorText} mt-3" role="alert">{form.error}</p>
{/if}

{#if data.users.length === 0}
	<p class="mt-6 text-sm text-neutral-600 dark:text-neutral-400">{t.none}</p>
{:else}
	<ul class="mt-6 space-y-5">
		{#each data.users as u (u.id)}
			<li class="border-l-2 border-neutral-300 pl-3 text-sm dark:border-neutral-700">
				<p>
					{#if u.name}<span class="font-medium">{u.name}</span>{/if}
					<span class="text-neutral-500 dark:text-neutral-400">{u.email}</span>
					{#if u.banned}
						<span class="text-red-700 dark:text-red-400">
							· {t.banned}{u.banReason ? `: ${u.banReason}` : ''}
						</span>
					{/if}
				</p>
				<p class="text-neutral-500 dark:text-neutral-400">
					{t.joined}
					{date.format(new Date(u.createdAt))} · {t.reports}: {u.feedback}
				</p>
				<div class="mt-2 flex flex-wrap items-center gap-2">
					{#if u.banned}
						<form method="POST" action="?/unban" use:enhance>
							<input type="hidden" name="userId" value={u.id} />
							<button class={button}>{t.unban}</button>
						</form>
					{:else}
						<form method="POST" action="?/ban" use:enhance class="flex items-center gap-2">
							<input type="hidden" name="userId" value={u.id} />
							<input name="reason" class="{inlineInput} w-40" placeholder={t.banReason} />
							<button class={dangerButton}>{t.banUser}</button>
						</form>
					{/if}
					{#if confirmDelete === u.id}
						<span>{format(t.confirmDeleteUser, { name: u.name || u.email })}</span>
						<form
							method="POST"
							action="?/delete"
							use:enhance={() =>
								async ({ update }) => {
									confirmDelete = null;
									await update();
								}}
						>
							<input type="hidden" name="userId" value={u.id} />
							<button class={dangerButton}>{t.confirm}</button>
						</form>
						<button type="button" class={button} onclick={() => (confirmDelete = null)}>
							{t.cancel}
						</button>
					{:else}
						<button type="button" class={dangerButton} onclick={() => (confirmDelete = u.id)}>
							{t.deleteUser}
						</button>
					{/if}
				</div>
			</li>
		{/each}
	</ul>
{/if}
