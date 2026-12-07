<script lang="ts">
	/**
	 * The mobile drawer. Ported from msvens/chess (`layout/NavbarMobileMenu.svelte`), links only.
	 * Every entry closes the drawer.
	 */
	import { page } from '$app/state';
	import { Icon } from 'svelte-hero-icons';
	import Link from '$lib/components/ui/Link.svelte';
	import { isActiveRoute } from './nav';
	import type { NavLinkItem } from './navTypes';

	interface NavbarMobileMenuProps {
		open: boolean;
		onClose: () => void;
		items: NavLinkItem[];
		closeLabel: string;
	}

	let { open, onClose, items, closeLabel }: NavbarMobileMenuProps = $props();

	const row = 'flex items-center px-4 py-3 transition-colors';
	const idle = 'text-neutral-600 dark:text-neutral-400';
	const activeText = 'text-neutral-900 dark:text-neutral-200';
</script>

<!-- Scrim. A plain div would not be reachable by keyboard, so it is a button with
     an accessible name; Escape is handled by the drawer's own controls. -->
<button
	aria-label={closeLabel}
	class="fixed inset-0 z-40 bg-black/50 transition-opacity duration-200 {open
		? 'opacity-100'
		: 'pointer-events-none opacity-0'}"
	onclick={onClose}
></button>

<div
	class="fixed top-12 right-0 z-50 h-[calc(100vh-48px)] w-56 border-l border-neutral-200 bg-white shadow-lg transition-all duration-200 ease-in-out md:hidden dark:border-neutral-700 dark:bg-neutral-950 {open
		? 'translate-x-0 opacity-100'
		: 'pointer-events-none translate-x-4 opacity-0'}"
>
	<div class="h-full overflow-y-auto py-2">
		{#each items as item (item.id)}
			{@const active = isActiveRoute(page.url.pathname, item.href)}
			<Link
				href={item.href}
				onclick={onClose}
				color="inherit"
				underline="never"
				class="{row} {active ? activeText : idle}"
			>
				{#if item.icon}
					<Icon src={item.icon} class="mr-3 h-6 w-6" aria-hidden="true" />
				{/if}
				<span class="text-base font-light">{item.label}</span>
			</Link>
		{/each}
	</div>
</div>
