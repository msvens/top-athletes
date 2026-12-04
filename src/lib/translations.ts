import type { Language } from '$lib/i18n';

export interface Translations {
	meta: {
		title: string;
		description: string;
	};
	topBar: {
		switchTo: string;
		toggleTheme: string;
	};
	home: {
		heading: string;
		intro: string;
	};
}

const en: Translations = {
	meta: {
		title: 'Top Athletes',
		description:
			'The greatest athletes of all time, ranked by a transparent model you can re-weight yourself.'
	},
	topBar: {
		switchTo: 'Svenska',
		toggleTheme: 'Toggle dark mode'
	},
	home: {
		heading: 'The greatest athletes of all time',
		intro:
			'A ranking built from dominance, the size and reach of each sport, and the money that pulls talent into it. Adjust the weights and watch it change.'
	}
};

const sv: Translations = {
	meta: {
		title: 'Toppidrottare',
		description:
			'Tidernas största idrottare, rankade med en öppen modell där du själv väljer viktningen.'
	},
	topBar: {
		switchTo: 'English',
		toggleTheme: 'Växla mörkt läge'
	},
	home: {
		heading: 'Tidernas största idrottare',
		intro:
			'En rankning byggd på dominans, idrottens storlek och spridning, och pengarna som drar talang till den. Ändra viktningen och se hur listan förändras.'
	}
};

const translations: Record<Language, Translations> = { en, sv };

export function getTranslation(lang: Language): Translations {
	return translations[lang];
}
