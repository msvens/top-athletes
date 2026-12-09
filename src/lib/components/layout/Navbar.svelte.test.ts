import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import Navbar from './Navbar.svelte';
import { brand, centerItems, iconActions } from './nav';

vi.mock('$app/state', () => ({ page: { url: new URL('http://localhost/sports/athletics') } }));

function renderNavbar(onTheme = vi.fn(), onLanguage = vi.fn()) {
	return render(Navbar, {
		props: {
			brand,
			centerItems: centerItems('en'),
			actions: iconActions('en', 'light', onTheme, onLanguage),
			menuLabel: 'Menu',
			closeMenuLabel: 'Close menu'
		}
	});
}

describe('Navbar', () => {
	it('renders the brand as stacked lines with a readable name', () => {
		renderNavbar();
		// Desktop and phone rows are both in the DOM, switched by breakpoint classes.
		const home = screen.getAllByRole('link', { name: 'top athletes' });
		expect(home).toHaveLength(2);
		expect(home[0]).toHaveAttribute('href', '/');
	});

	it('renders every section', () => {
		renderNavbar();
		for (const item of centerItems('en')) {
			expect(screen.getAllByRole('link', { name: item.label }).length).toBeGreaterThan(0);
		}
	});

	it('switches theme and language from the icon buttons', async () => {
		const onTheme = vi.fn();
		const onLanguage = vi.fn();
		renderNavbar(onTheme, onLanguage);
		await userEvent.click(screen.getAllByRole('button', { name: 'Dark mode' })[0]);
		await userEvent.click(screen.getAllByRole('button', { name: 'Svenska' })[0]);
		expect(onTheme).toHaveBeenCalledOnce();
		expect(onLanguage).toHaveBeenCalledOnce();
	});

	it('opens the drawer from the hamburger and closes it from a link', async () => {
		renderNavbar();
		const burger = screen.getByRole('button', { name: 'Menu' });
		expect(burger).toHaveAttribute('aria-expanded', 'false');
		await userEvent.click(burger);
		expect(burger).toHaveAttribute('aria-expanded', 'true');
		const drawerLinks = screen.getAllByRole('link', { name: 'Countries' });
		await userEvent.click(drawerLinks[drawerLinks.length - 1]);
		expect(burger).toHaveAttribute('aria-expanded', 'false');
	});

	it('shows Tune in the desktop and the phone row, never only in the menu', async () => {
		const onToggle = vi.fn();
		render(Navbar, {
			props: {
				brand,
				centerItems: centerItems('en'),
				tune: { label: 'Tune', name: null, open: false, onToggle },
				menuLabel: 'Menu',
				closeMenuLabel: 'Close menu'
			}
		});
		const items = screen.getAllByRole('button', { name: /Tune/ });
		expect(items).toHaveLength(2);
		await userEvent.click(items[0]);
		expect(onToggle).toHaveBeenCalledOnce();
	});

	it('names the current ranking as part of the Tune label', () => {
		render(Navbar, {
			props: {
				brand,
				tune: { label: 'Tune', name: 'Icons', open: false, onToggle: vi.fn() },
				menuLabel: 'Menu',
				closeMenuLabel: 'Close menu'
			}
		});
		// Desktop and phone show the name beside the icon; the accessible name still says Tune.
		expect(screen.getAllByText('Icons')).toHaveLength(2);
		expect(screen.getAllByRole('button', { name: 'Tune: Icons' })).toHaveLength(2);
	});
});
