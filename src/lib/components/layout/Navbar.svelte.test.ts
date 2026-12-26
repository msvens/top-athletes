import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import Navbar from './Navbar.svelte';
import { brand, centerItems, iconActions } from './nav';

type Tune = { label: string; name: string | null; open: boolean; onToggle: () => void };

function renderNavbar(
	options: { onTheme?: () => void; onLanguage?: () => void; tune?: Tune } = {}
) {
	return render(Navbar, {
		props: {
			brand,
			currentPath: '/sports/athletics',
			centerItems: centerItems('en'),
			actions: iconActions(
				'en',
				'light',
				options.onTheme ?? vi.fn(),
				options.onLanguage ?? vi.fn()
			),
			tune: options.tune,
			menuLabel: 'Menu'
		}
	});
}

describe('Navbar', () => {
	it('links the brand home, named by its two stacked lines', () => {
		renderNavbar();
		expect(screen.getByRole('link', { name: 'top athletes' })).toHaveAttribute('href', '/');
	});

	it('switches theme and language from the icon buttons', async () => {
		const onTheme = vi.fn();
		const onLanguage = vi.fn();
		renderNavbar({ onTheme, onLanguage });
		await userEvent.click(screen.getByRole('button', { name: 'Dark mode' }));
		await userEvent.click(screen.getByRole('button', { name: 'Svenska' }));
		expect(onTheme).toHaveBeenCalledOnce();
		expect(onLanguage).toHaveBeenCalledOnce();
	});

	// Tune is in the bar's own row, which phones show too, so it is never only in the menu.
	it('names the current ranking on the Tune button and toggles the panel', async () => {
		const onToggle = vi.fn();
		renderNavbar({ tune: { label: 'Tune', name: 'Icons', open: false, onToggle } });
		const tune = screen.getByRole('button', { name: 'Tune: Icons' });
		expect(tune).toHaveTextContent('Icons');
		expect(tune).toHaveAttribute('aria-expanded', 'false');
		await userEvent.click(tune);
		expect(onToggle).toHaveBeenCalledOnce();
	});
});
