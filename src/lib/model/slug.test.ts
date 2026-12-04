import { describe, expect, it } from 'vitest';
import { slugify } from './slug';

describe('slugify', () => {
	it.each([
		['Lionel Messi', 'lionel-messi'],
		['Pelé', 'pele'],
		['Marit Bjørgen', 'marit-bjorgen'],
		['Nadia Comăneci', 'nadia-comaneci'],
		['Emil Zátopek', 'emil-zatopek'],
		['Jan Železný', 'jan-zelezny'],
		['Ole Einar Bjørndalen', 'ole-einar-bjorndalen'],
		['Robert Lewandowski', 'robert-lewandowski'],
		['Kazimierz Deyna', 'kazimierz-deyna'],
		['Justyna Kowalczyk-Tekieli', 'justyna-kowalczyk-tekieli'],
		['Rafał Majka', 'rafal-majka'],
		['Floyd Mayweather Jr.', 'floyd-mayweather-jr'],
		["Shaquille O'Neal", 'shaquille-o-neal'],
		['Karl-Heinz Rummenigge', 'karl-heinz-rummenigge'],
		['Dominik Hašek', 'dominik-hasek'],
		['Ingemar Stenmark  ', 'ingemar-stenmark']
	])('%s → %s', (name, slug) => {
		expect(slugify(name)).toBe(slug);
	});
});
