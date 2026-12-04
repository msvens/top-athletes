import { render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import TopBar from './TopBar.svelte';

vi.mock('$app/state', () => ({
	page: { url: new URL('http://localhost/en/athletes/lionel-messi/') }
}));

describe('TopBar', () => {
	it('links to the same page in the other language', () => {
		render(TopBar, { lang: 'en' });
		expect(screen.getByRole('link', { name: 'Svenska' })).toHaveAttribute(
			'href',
			'/sv/athletes/lionel-messi/'
		);
	});

	it('labels the theme toggle in the page language', () => {
		render(TopBar, { lang: 'sv' });
		expect(screen.getByRole('button', { name: 'Växla mörkt läge' })).toBeInTheDocument();
	});
});
