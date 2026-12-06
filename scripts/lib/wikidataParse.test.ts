import { describe, expect, it } from 'vitest';
import {
	countryCodes,
	nameMatches,
	summarisePerson,
	yearOf,
	type WikidataEntity
} from './wikidataParse';

const item = (id: string) => ({ mainsnak: { datavalue: { value: { id } } } });
const time = (t: string) => ({ mainsnak: { datavalue: { value: { time: t } } } });
const str = (s: string) => ({ mainsnak: { datavalue: { value: s } } });

const federer: WikidataEntity = {
	id: 'Q1426',
	// Only a 'mul' label, as Wikidata now stores many names.
	labels: { mul: { value: 'Roger Federer' } },
	descriptions: { en: { value: 'Swiss tennis player' } },
	aliases: { en: [{ value: 'RF' }] },
	claims: {
		P31: [item('Q5')],
		P21: [item('Q6581097')],
		P569: [time('+1981-08-08T00:00:00Z')],
		P27: [item('Q39')],
		P641: [item('Q847')],
		P18: [str('Roger Federer 2015.jpg')],
		// A claim without a value ("unknown value") must not break parsing.
		P570: [{ mainsnak: {} }]
	},
	sitelinks: { enwiki: { title: 'Roger Federer' }, svwiki: { title: 'Roger Federer' } }
};

describe('summarisePerson', () => {
	it('extracts the facts the pipeline needs', () => {
		expect(summarisePerson(federer)).toEqual({
			id: 'Q1426',
			label: 'Roger Federer',
			description: 'Swiss tennis player',
			aliases: ['RF'],
			isHuman: true,
			gender: 'm',
			born: 1981,
			died: null,
			citizenship: ['Q39'],
			sports: ['Q847'],
			wikipedia: { en: 'Roger Federer', sv: 'Roger Federer' },
			image: 'Roger Federer 2015.jpg',
			suggestedSlug: 'roger-federer'
		});
	});

	it('recognises non-humans and missing data', () => {
		const horse = summarisePerson({ id: 'Q1', claims: { P31: [item('Q726')] } });
		expect(horse).toMatchObject({ isHuman: false, label: null, gender: null, suggestedSlug: null });
	});
});

describe('yearOf', () => {
	it('reads signed years', () => {
		expect(yearOf({ time: '+1897-06-13T00:00:00Z' })).toBe(1897);
		expect(yearOf({ time: '-0776-00-00T00:00:00Z' })).toBe(-776);
		expect(yearOf(undefined)).toBeNull();
	});
});

describe('countryCodes', () => {
	it('maps countries to IOC codes where Wikidata has one', () => {
		expect(
			countryCodes([
				{ id: 'Q39', labels: { en: { value: 'Switzerland' } }, claims: { P984: [str('SUI')] } },
				{ id: 'Q15180', labels: { en: { value: 'Soviet Union' } }, claims: { P984: [str('URS')] } },
				{ id: 'Q99', labels: { mul: { value: 'Nowhere' } } }
			])
		).toEqual({
			Q39: { label: 'Switzerland', ioc: 'SUI' },
			Q15180: { label: 'Soviet Union', ioc: 'URS' },
			Q99: { label: 'Nowhere', ioc: null }
		});
	});
});

describe('nameMatches', () => {
	it('accepts exact, diacritic-free and shortened names', () => {
		expect(nameMatches('Roger Federer', { label: 'Roger Federer', aliases: [] })).toBe(true);
		expect(nameMatches('Nadia Comaneci', { label: 'Nadia Comăneci', aliases: [] })).toBe(true);
		expect(nameMatches('Marta', { label: 'Marta Vieira da Silva', aliases: ['Marta'] })).toBe(true);
		expect(
			nameMatches('Aleksandr Karelin', { label: 'Aleksandr Aleksandrovich Karelin', aliases: [] })
		).toBe(true);
	});

	it('accepts the English Wikipedia title when the Wikidata label is vandalised', () => {
		const vandalised = { label: 'Niki pls', aliases: [], wikipedia: { en: 'Niki Lauda' } };
		expect(nameMatches('Niki Lauda', vandalised)).toBe(true);
		const disambiguated = {
			label: 'x',
			aliases: [],
			wikipedia: { en: 'Ronaldo (Brazilian footballer)' }
		};
		expect(nameMatches('Ronaldo', disambiguated)).toBe(true);
	});

	it('rejects a different person', () => {
		expect(nameMatches('Serena Williams', { label: 'Venus Williams', aliases: [] })).toBe(false);
	});
});
