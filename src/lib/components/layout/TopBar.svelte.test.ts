import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import { language } from '$lib/stores/language.svelte';
import TopBar from './TopBar.svelte';

describe('TopBar', () => {
	it('switches the language in place and offers the other one', async () => {
		language.set('en');
		render(TopBar);
		await fireEvent.click(screen.getByRole('button', { name: 'Svenska' }));
		expect(language.current).toBe('sv');
		expect(screen.getByRole('button', { name: 'English' })).toBeInTheDocument();
	});

	it('labels the theme toggle in the current language', () => {
		language.set('sv');
		render(TopBar);
		expect(screen.getByRole('button', { name: 'Växla mörkt läge' })).toBeInTheDocument();
	});
});
