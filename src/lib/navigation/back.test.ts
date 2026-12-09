import { describe, expect, it } from 'vitest';
import { backTarget, type BackNames } from './back';

const names: BackNames = {
	ranking: 'Top 500',
	home: 'Top Athletes',
	sports: 'Sports',
	countries: 'Countries',
	decades: 'Decades',
	sport: (id) => (id === 'athletics' ? 'Athletics' : null),
	country: (slug) => (slug === 'united-states' ? 'United States' : null),
	decade: (slug) => (slug === '1990s' ? '1990s' : null),
	athlete: (slug) => (slug === 'usain-bolt' ? 'Usain Bolt' : null)
};
const from = (path: string) => new URL(`http://localhost${path}`);

describe('backTarget', () => {
	it('goes back to the page the visitor came from, named after it', () => {
		expect(backTarget(from('/sports/athletics'), names)).toEqual({
			href: '/sports/athletics',
			label: 'Athletics',
			history: true
		});
		expect(backTarget(from('/countries/united-states'), names).label).toBe('United States');
		expect(backTarget(from('/decades/1990s'), names).label).toBe('1990s');
		expect(backTarget(from('/ranking'), names).label).toBe('Top 500');
		expect(backTarget(from('/'), names).label).toBe('Top Athletes');
		expect(backTarget(from('/ranking/usain-bolt'), names).label).toBe('Usain Bolt');
	});

	it('keeps the query, so a shared-settings or filtered address comes back as it was', () => {
		expect(backTarget(from('/ranking?c=30'), names).href).toBe('/ranking?c=30');
	});

	it('falls back to the ranking from outside the site or an unknown page', () => {
		expect(backTarget(null, names)).toEqual({ href: '/ranking', label: 'Top 500', history: false });
		expect(backTarget(from('/sports/curling'), names)).toEqual({
			href: '/ranking',
			label: 'Top 500',
			history: false
		});
	});
});
