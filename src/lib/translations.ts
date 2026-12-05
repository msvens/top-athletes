import type { Language } from '$lib/i18n';
import type { Dimension } from '$lib/model/score';

interface Control {
	label: string;
	help: string;
}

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
	controls: {
		show: string;
		hide: string;
		custom: string;
		weights: string;
		weightsHelp: string;
		dimensions: Record<Dimension, Control>;
		adjustments: string;
		peakBalance: Control & { peak: string; longevity: string };
		eraCorrection: Control;
		fieldDepth: Control;
		filters: string;
		gender: { label: string; all: string; m: string; f: string };
		regional: Control;
		reset: string;
		resetDefaults: string;
	};
	explain: {
		howHeading: string;
		how: string[];
		/** Dimension names as used mid-sentence. */
		nouns: Record<Dimension, string>;
		lifted: string;
		heldBack: string;
		band: string;
		bandStrong: string;
		bandWeak: string;
		bandSports: string;
	};
	credits: {
		heading: string;
		intro: string;
		photo: string;
		via: string;
	};
	footer: {
		photos: string;
		credits: string;
		source: string;
	};
	list: {
		up: string;
		down: string;
		empty: string;
		count: string;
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
			'A ranking built from how dominant each athlete was, scaled by the size and global reach of their sport. Adjust the weights, or add money and cultural impact, and watch it change.'
	},
	controls: {
		show: 'Adjust ranking',
		hide: 'Hide adjustments',
		custom: 'custom ranking (▲▼ places moved vs. default)',
		weights: 'Weights',
		weightsHelp: 'Only the balance between the weights matters. Set one to 0 to switch it off.',
		dimensions: {
			D: {
				label: 'Dominance',
				help: 'How far above their rivals the athlete was, at their best and over time.'
			},
			P: {
				label: 'Player pool',
				help: 'How many people play the sport: the more players, the harder it is to be the best.'
			},
			B: {
				label: 'Global reach',
				help: 'How many nations compete in the sport at world level.'
			},
			E: {
				label: 'Money',
				help: 'How much the sport pays its top athletes: money pulls talent in from other sports.'
			},
			C: {
				label: 'Cultural impact',
				help: 'How far beyond the sport the athlete mattered. Off by default.'
			}
		},
		adjustments: 'Adjustments',
		peakBalance: {
			label: 'Peak vs longevity',
			help: 'How dominance is measured: a peerless peak, or a long time at the top.',
			peak: 'Peak',
			longevity: 'Longevity'
		},
		eraCorrection: {
			label: 'Era correction',
			help: "Before TV money, sports paid much the same, so older careers aren't judged by today's money."
		},
		fieldDepth: {
			label: 'Field depth',
			help: 'Discount eras with thin competition: few nations, segregation, amateur rules. Off by default.'
		},
		filters: 'Show',
		gender: { label: 'Gender', all: 'All', m: 'Men', f: 'Women' },
		regional: {
			label: 'Include regional sports',
			help: 'Sports played seriously in only a few countries (American football, baseball, ice hockey, cricket).'
		},
		reset: 'reset',
		resetDefaults: 'Reset to defaults'
	},
	explain: {
		howHeading: 'How the ranking works',
		how: [
			'Dominance: how far above their rivals the athlete was, both at their peak and over their career. Always judged within their own sport.',
			'Player pool and global reach: how many people play the sport and how many nations compete at world level. Being the best of many is harder than being the best of few.',
			"Money: how much the sport pays its top athletes, because money pulls talent in from other sports. Measured per sport, never from the athlete's own earnings.",
			"Era correction: before the TV-money era sports paid much the same, so older careers aren't judged by today's money.",
			"Men and women are measured against their own field: women's football has its own player pool and money."
		],
		nouns: {
			D: 'dominance',
			P: 'player pool',
			B: 'global reach',
			E: 'money',
			C: 'cultural impact'
		},
		lifted: 'Lifted by {list}',
		heldBack: 'held back by {list}',
		band: 'Ranks {from}–{to}',
		bandStrong: 'Strongest on {list}.',
		bandWeak: 'Weakest on {list}.',
		bandSports: 'Mostly {list}.'
	},
	credits: {
		heading: 'Photo credits',
		intro:
			'All photos come from Wikimedia Commons and are used under their free licences. Cropped versions keep the original licence.',
		photo: 'Photo',
		via: 'via Wikimedia Commons'
	},
	footer: {
		photos: 'Photos: Wikimedia Commons',
		credits: 'credits',
		source: 'Source code and data on GitHub'
	},
	list: {
		up: 'Up {n} from the default ranking',
		down: 'Down {n} from the default ranking',
		empty: 'No athletes match these filters.',
		count: '{n} athletes'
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
			'En rankning byggd på hur dominant varje idrottare var, viktad efter idrottens storlek och globala spridning. Ändra viktningen, eller lägg till pengar och kulturell betydelse, och se hur listan förändras.'
	},
	controls: {
		show: 'Justera rankningen',
		hide: 'Dölj justeringar',
		custom: 'egen rankning (▲▼ placeringar flyttade mot standard)',
		weights: 'Vikter',
		weightsHelp:
			'Det är bara balansen mellan vikterna som spelar roll. Sätt en till 0 för att stänga av den.',
		dimensions: {
			D: {
				label: 'Dominans',
				help: 'Hur långt över sina rivaler idrottaren var, när den var som bäst och över tid.'
			},
			P: {
				label: 'Antal utövare',
				help: 'Hur många som utövar idrotten: ju fler utövare, desto svårare att bli bäst.'
			},
			B: {
				label: 'Global spridning',
				help: 'Hur många nationer som tävlar i idrotten på världsnivå.'
			},
			E: {
				label: 'Pengar',
				help: 'Hur mycket idrotten betalar sina bästa: pengar lockar talang från andra idrotter.'
			},
			C: {
				label: 'Kulturell betydelse',
				help: 'Hur mycket idrottaren betydde utanför idrotten. Avstängd som standard.'
			}
		},
		adjustments: 'Justeringar',
		peakBalance: {
			label: 'Topp eller uthållighet',
			help: 'Hur dominans mäts: en oöverträffad topp, eller lång tid i toppen.',
			peak: 'Topp',
			longevity: 'Uthållighet'
		},
		eraCorrection: {
			label: 'Epokjustering',
			help: 'Före tv-pengarna betalade idrotterna ungefär lika, så äldre karriärer bedöms inte efter dagens pengar.'
		},
		fieldDepth: {
			label: 'Konkurrensdjup',
			help: 'Räkna ned epoker med tunn konkurrens: få nationer, segregation, amatörregler. Avstängd som standard.'
		},
		filters: 'Visa',
		gender: { label: 'Kön', all: 'Alla', m: 'Män', f: 'Kvinnor' },
		regional: {
			label: 'Ta med regionala idrotter',
			help: 'Idrotter som utövas seriöst i bara ett fåtal länder (amerikansk fotboll, baseboll, ishockey, cricket).'
		},
		reset: 'återställ',
		resetDefaults: 'Återställ standardläget'
	},
	explain: {
		howHeading: 'Så fungerar rankningen',
		how: [
			'Dominans: hur långt över sina rivaler idrottaren var, både på toppen och över karriären. Bedöms alltid inom den egna idrotten.',
			'Antal utövare och global spridning: hur många som utövar idrotten och hur många nationer som tävlar på världsnivå. Att bli bäst bland många är svårare än bland få.',
			'Pengar: hur mycket idrotten betalar sina bästa, eftersom pengar lockar talang från andra idrotter. Mäts per idrott, aldrig utifrån idrottarens egna inkomster.',
			'Epokjustering: före tv-pengarna betalade idrotterna ungefär lika, så äldre karriärer bedöms inte efter dagens pengar.',
			'Män och kvinnor mäts mot sitt eget fält: damfotbollen har sitt eget antal utövare och sina egna pengar.'
		],
		nouns: {
			D: 'dominans',
			P: 'antal utövare',
			B: 'global spridning',
			E: 'pengar',
			C: 'kulturell betydelse'
		},
		lifted: 'Lyfts av {list}',
		heldBack: 'dras ned av {list}',
		band: 'Plats {from}–{to}',
		bandStrong: 'Starkast på {list}.',
		bandWeak: 'Svagast på {list}.',
		bandSports: 'Mest {list}.'
	},
	credits: {
		heading: 'Bildkällor',
		intro:
			'Alla foton kommer från Wikimedia Commons och används enligt sina fria licenser. Beskurna versioner behåller originalets licens.',
		photo: 'Foto',
		via: 'via Wikimedia Commons'
	},
	footer: {
		photos: 'Foton: Wikimedia Commons',
		credits: 'bildkällor',
		source: 'Källkod och data på GitHub'
	},
	list: {
		up: 'Upp {n} jämfört med standardrankningen',
		down: 'Ned {n} jämfört med standardrankningen',
		empty: 'Inga idrottare matchar filtren.',
		count: '{n} idrottare'
	}
};

const translations: Record<Language, Translations> = { en, sv };

export function getTranslation(lang: Language): Translations {
	return translations[lang];
}

/** Fill `{n}`-style placeholders. */
export function format(template: string, values: Record<string, string | number>): string {
	return template.replace(/\{(\w+)\}/g, (m, k: string) => (k in values ? String(values[k]) : m));
}
