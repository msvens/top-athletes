import type { Language } from '$lib/i18n';
import type { PresetId } from '$lib/model/presets';
import type { Dimension } from '$lib/model/score';
import type { GuidanceKind } from '$lib/ranking/guidance';
import type {
	FeedbackKind,
	FeedbackSection,
	FeedbackStatus,
	TalkLabel,
	VoteDirection
} from '$lib/model/feedback';

interface Control {
	label: string;
	help: string;
}

export interface Translations {
	meta: {
		title: string;
		description: string;
		/** `{name}` is the sport. */
		sportDescription: string;
		methodDescription: string;
		aboutDescription: string;
	};
	navbar: {
		tune: string;
		/** `{n}`: the list's rounded size ("Top 500"). */
		ranking: string;
		sports: string;
		countries: string;
		decades: string;
		darkMode: string;
		lightMode: string;
		swedish: string;
		english: string;
		menu: string;
		closeMenu: string;
		signIn: string;
		account: string;
	};
	home: {
		heading: string;
		intro: string;
	};
	/** The front page. `{n}` is the number of athletes, `{sports}` of sports. */
	front: {
		title: string;
		intro: string;
		top: string;
		/** After the top five when the visitor's settings aren't the default. */
		atYourSettings: string;
		seeAll: string;
		/** The sign-up nudge: why, and a link (signed out) or where to go (signed in). */
		join: { text: string; link: string; signedIn: string };
		sections: Record<
			'ranking' | 'sports' | 'countries' | 'decades' | 'method',
			{ title: string; description: string }
		>;
	};
	controls: {
		show: string;
		hide: string;
		custom: string;
		weights: string;
		weightsHelp: string;
		dimensions: Record<Dimension, Control>;
		adjustments: string;
		peakBalance: Control & {
			peak: string;
			longevity: string;
			/** Longer names with a hint, for the athlete page. */
			peakLong: string;
			longevityLong: string;
		};
		eraCorrection: Control;
		fieldDepth: Control;
		gender: { label: string; all: string; m: string; f: string };
		resetDefaults: string;
		share: string;
		copied: string;
		copyThis: string;
		fromLink: string;
		/** Shown instead of a weight's share when it is switched off. */
		off: string;
		on: string;
		/** A lever that acts through one that is switched off. */
		noEffect: string;
		/** `{peak}` and `{longevity}` percentages under the peak/longevity slider. */
		split: string;
		presets: string;
		/** The presets dropdown when the settings match none of them. */
		customPreset: string;
		preset: Record<PresetId, { label: string; hint: string }>;
	};
	explain: {
		howHeading: string;
		readMore: string;
		how: string[];
	};
	credits: {
		heading: string;
		intro: string;
		photo: string;
		via: string;
	};
	footer: {
		about: string;
		method: string;
		github: string;
		feedback: string;
		privacy: string;
	};
	list: {
		up: string;
		down: string;
		empty: string;
		count: string;
		columns: {
			rank: string;
			name: string;
			sport: string;
			country: string;
			gender: string;
			career: string;
			score: string;
		};
		/** Short gender labels for the table. */
		genderShort: { m: string; f: string };
	};
	filters: {
		decade: string;
		allDecades: string;
		/** `{decade}` is e.g. 1990. */
		decadeItem: string;
		country: string;
		allCountries: string;
		sport: string;
		allSports: string;
		search: string;
		noResults: string;
		findAthlete: string;
		findCountry: string;
		findSport: string;
		clearSearch: string;
		noMatches: string;
		resultCount: string;
		/** Under the filters when any is set. */
		rankNote: string;
	};
	notFound: {
		title: string;
		message: string;
		home: string;
		errorTitle: string;
		errorMessage: string;
		/** Shown while the data loads. */
		loading: string;
		/** Shown when the data can't be fetched. */
		loadError: string;
		athlete: string;
		sport: string;
		toRanking: string;
		toSports: string;
	};
	groups: {
		countries: string;
		countriesIntro: string;
		decades: string;
		decadesIntro: string;
		/** Ranks on the decade pages are for whole careers. */
		decadesNote: string;
		/** On a country or decade page: `{n}` athletes, `{m}` men, `{w}` women. */
		counts: string;
		columns: {
			country: string;
			decade: string;
			athletes: string;
			men: string;
			women: string;
			best: string;
		};
		backCountries: string;
		backDecades: string;
		noCountry: string;
		noDecade: string;
	};
	sports: {
		heading: string;
		intro: string;
		back: string;
		columns: {
			sport: string;
			athletes: string;
			pool: string;
			reach: string;
			money: string;
			factor: string;
		};
		/** Shown next to a sport × gender with estimated values. */
		estimates: string;
		regional: string;
		/** `{ranking}`: the preset's name, or Custom; `{factor}`. */
		factorLine: string;
		scaleP: string;
		scaleB: string;
		scaleE: string;
		raw: { practitioners: string; nations: string; earnings: string };
		basis: string;
		sources: string;
		noSources: string;
		confidence: { sourced: string; derived: string; estimate: string };
		confidenceHelp: { sourced: string; derived: string; estimate: string };
		athletes: string;
		rank: string;
	};
	athlete: {
		/** `{page}`: the page the visitor came from ("Athletics", "Top 500"). */
		back: string;
		rank: string;
		score: string;
		career: string;
		active: string;
		scores: string;
		sport: string;
		sportHelp: string;
		/** `{rank}` at the visitor's (customised) settings. */
		atYourSettings: string;
		why: string;
		byPreset: string;
		/** After a note: the preset that ranks the athlete higher, `{preset}` and `{rank}`. */
		presetRank: string;
		/** The same for the preset that ranks the athlete highest of all. */
		presetRankBest: string;
		note: Record<GuidanceKind, string>;
		/** `{sport}`, `{factor}` (e.g. ×0.89). */
		factorLine: string;
		notCounted: string;
		/** Heading of the career story. */
		story: string;
		achievements: string;
		source: string;
		wikipedia: string;
		photo: string;
		researched: string;
		/** The feedback link in the athlete page's footer. */
		report: string;
	};
	signin: {
		title: string;
		intro: string;
		/** What signing in lets you do (a short list). */
		benefits: string[];
		emailOnly: string;
		/** `{terms}` and `{privacy}` are links. */
		accept: string;
		termsLink: string;
		privacyLink: string;
		google: string;
		or: string;
		email: string;
		sendCode: string;
		sending: string;
		/** `{email}`. */
		codeSent: string;
		code: string;
		verify: string;
		otherEmail: string;
		wrongCode: string;
		sendFailed: string;
		tooMany: string;
		locked: string;
		blocked: string;
		failed: string;
		privacy: string;
	};
	feedback: {
		title: string;
		/** `{name}`: the athlete. */
		titleAthlete: string;
		intro: string;
		kind: string;
		kinds: Record<FeedbackKind, string>;
		body: string;
		placeholder: string;
		send: string;
		sending: string;
		sent: string;
		another: string;
		signInFirst: string;
		failed: string;
		limit: string;
		/** Under the ranking table. */
		missingAthlete: string;
		disagree: string;
	};
	account: {
		title: string;
		/** `{email}`. */
		signedInAs: string;
		mine: string;
		none: string;
		/** `{name}`: the athlete the report is about. */
		about: string;
		status: Record<FeedbackStatus, string>;
		signOut: string;
		admin: string;
		votes: string;
		noVotes: string;
		deleteHeading: string;
		deleteText: string;
		delete: string;
		deleteConfirm: string;
		deleteYes: string;
		cancel: string;
		deleted: string;
		failed: string;
	};
	privacy: {
		title: string;
		description: string;
	};
	terms: {
		title: string;
		description: string;
	};
	/** "Should rank higher/lower" on the athlete page. */
	talk: {
		vote: Record<VoteDirection, string>;
		/** `{direction}`. */
		yours: string;
		reason: string;
		placeholder: string;
		/** `{n}`: characters still needed. */
		needMore: string;
		send: string;
		cancel: string;
		change: string;
		withdraw: string;
		signIn: string;
		labels: Record<TalkLabel, string>;
		/** `{n}`. */
		votes: string;
		whatPeopleSay: string;
		signInToRead: string;
		noneYet: string;
		limit: string;
		failed: string;
		/** The one-time hint; `{flag}` is where the flag icon goes. */
		hintRank: string;
		hintFlag: string;
		hintClose: string;
	};
	/** The flags beside each section of the athlete page. */
	flag: {
		/** `{section}`. */
		label: string;
		prompt: string;
		send: string;
		sending: string;
		sent: string;
		signIn: string;
		cancel: string;
		failed: string;
		limit: string;
	};
	sections: Record<FeedbackSection, string>;
	/** The owner's moderation pages. */
	admin: {
		title: string;
		feedback: string;
		users: string;
		mail: string;
		votes: string;
		noVotes: string;
		hidden: string;
		unhide: string;
		/** `{name}`: an athlete. */
		votesOn: string;
		allOpen: string;
		allKinds: string;
		filter: string;
		includeBanned: string;
		none: string;
		/** `{name}`, `{email}`. */
		by: string;
		banned: string;
		note: string;
		save: string;
		hide: string;
		delete: string;
		ban: string;
		banUser: string;
		banReason: string;
		unban: string;
		reports: string;
		joined: string;
		deleteUser: string;
		/** `{name}`. */
		confirmDeleteUser: string;
		confirm: string;
		cancel: string;
		done: string;
		mailIntro: string;
		/** `{email}`, `{date}`. */
		connectedAs: string;
		notConnected: string;
		connect: string;
		reconnect: string;
		disconnect: string;
		test: string;
		/** `{email}`. */
		testSent: string;
		connected: string;
		problems: { denied: string; state: string; failed: string };
	};
}

const en: Translations = {
	meta: {
		title: 'Top Athletes',
		description:
			'The greatest athletes of all time, ranked by a transparent model you can re-weight yourself.',
		sportDescription:
			'{name}: how many play it, in how many countries, how that values its athletes in the ranking, and its greatest athletes.',
		methodDescription:
			'How the ranking works: dominance scaled by the reach of the sport, every lever with its default, and why.',
		aboutDescription:
			'About Top Athletes: why it exists, how the data is made, who is behind it and what it is built with.'
	},
	navbar: {
		tune: 'Tune',
		ranking: 'Top {n}',
		sports: 'Sports',
		countries: 'Countries',
		decades: 'Decades',
		darkMode: 'Dark mode',
		lightMode: 'Light mode',
		swedish: 'Svenska',
		english: 'English',
		menu: 'Menu',
		closeMenu: 'Close menu',
		signIn: 'Sign in',
		account: 'Your account'
	},
	front: {
		title: 'Who is the greatest athlete of all time?',
		intro:
			'Messi or Phelps? Bolt or Bradman? It depends on what you value, so here you decide. Weigh dominance against the size of the sport, throw in money or fame, and watch {n} athletes from {sports} sports reshuffle in front of you.',
		top: 'The top five right now',
		atYourSettings: 'at your settings',
		seeAll: 'See all {n}',
		join: {
			text: 'Disagree with a placement? Sign in to say which athletes should rank higher or lower, and why, and to read what others think.',
			link: 'Sign in',
			signedIn: 'Disagree with a placement? Open any athlete and say why, or report an error there.'
		},
		sections: {
			ranking: {
				title: 'The top {top}',
				description: 'The full ranking, with filters, search and the dials to re-weight it'
			},
			sports: {
				title: 'Sports',
				description: '{sports} sports: how many play them, where, and who ruled them'
			},
			countries: {
				title: 'Countries',
				description: 'Find your country and its greatest athletes'
			},
			decades: { title: 'Decades', description: 'Who ruled the 1930s, or the 2010s?' },
			method: {
				title: 'How it works',
				description: 'The model, every dial, and what is deliberately left out'
			}
		}
	},
	home: {
		heading: 'The greatest athletes of all time',
		intro:
			'A ranking built from how dominant each athlete was, scaled by the size and global reach of their sport. Adjust the weights, or add money and cultural impact, and watch it change.'
	},
	controls: {
		show: 'Tune the ranking',
		hide: 'Close',
		custom: 'Custom (▲▼ places moved vs. Balanced)',
		weights: 'Weights',
		weightsHelp: 'Only the balance between the weights matters. The switch turns a weight off.',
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
			label: 'Dominance: peak or longevity',
			help: 'Peak is how dominant they were at their best: titles won against the chances their sport offers, and the margin over rivals. Longevity is how many years they stayed at the top.',
			peak: 'Peak',
			longevity: 'Longevity',
			peakLong: 'Peak: at their best (titles, margin over rivals)',
			longevityLong: 'Longevity: years at the top'
		},
		eraCorrection: {
			label: 'Era correction',
			help: "Before TV money, sports paid much the same, so older careers aren't judged by today's money."
		},
		fieldDepth: {
			label: 'Field depth',
			help: 'Discount eras with thin competition: few nations, segregation, amateur rules. Off by default.'
		},
		gender: { label: 'Gender', all: 'All', m: 'Men', f: 'Women' },
		resetDefaults: 'Back to Balanced',
		share: 'Share settings',
		copied: 'Link copied',
		copyThis: 'Copy this link:',
		fromLink: 'from a shared link',
		off: 'off',
		on: 'on',
		noEffect: 'No effect at these settings.',
		split: '{peak}% peak · {longevity}% longevity',
		presets: 'Presets',
		customPreset: 'Custom',
		preset: {
			default: {
				label: 'Balanced',
				hint: 'Our ranking: dominance balanced against how big and global the sport is.'
			},
			dominance: {
				label: 'Pure dominance',
				hint: 'Only how far above their rivals each athlete was, whatever the sport.'
			},
			peak: { label: 'Peak performers', hint: 'Only how dominant they were at their best.' },
			depth: {
				label: 'Deepest fields',
				hint: 'Balanced, with field depth on: eras with thin competition count for less.'
			},
			stage: {
				label: 'Biggest stage',
				hint: 'Dominance, with more weight on sports the whole world plays.'
			},
			icons: {
				label: 'Icons',
				hint: 'Cultural impact turned up: who mattered far beyond their sport.'
			},
			fame: { label: 'Money and fame', hint: 'Money and cultural impact on: the commercial lens.' }
		}
	},
	explain: {
		howHeading: 'How the ranking works',
		readMore: 'Every lever, its default and why →',
		how: [
			'Dominance: how far above their rivals the athlete was, judged within their own sport and gender. It blends peak (titles and margin over rivals at their best) and longevity (years at the top), {peak}/{longevity} by default. Only the top of the scale really counts: a 97 is worth far more than a 90.',
			"The sport's reach then scales that score: how many people play it in organized form and how many nations compete at world level. The best ever in the biggest sport keeps the whole score; the same dominance in a small, narrow sport keeps less.",
			"Money and cultural impact are off by default. Switch them on to reward sports that pay their top athletes well (measured per sport, never from the athlete's own earnings) or athletes who mattered far beyond their sport.",
			"Era correction and field depth adjust for history: older careers aren't judged by today's money, and eras with thin competition can be discounted (off by default).",
			"Men and women are measured against their own field: women's football has its own player pool and reach."
		]
	},
	credits: {
		heading: 'Photo credits',
		intro:
			'All photos come from Wikimedia Commons and are used under their free licences. Cropped versions keep the original licence.',
		photo: 'Photo',
		via: 'via Wikimedia Commons'
	},
	footer: {
		about: 'About',
		method: 'How it works',
		github: 'GitHub',
		feedback: 'Feedback',
		privacy: 'Privacy'
	},
	list: {
		up: 'Up {n} from Balanced',
		down: 'Down {n} from Balanced',
		empty: 'No athletes match these filters.',
		count: '{n} athletes',
		columns: {
			rank: '#',
			name: 'Athlete',
			sport: 'Sport',
			country: 'Country',
			gender: 'Gender',
			career: 'Elite years',
			score: 'Score'
		},
		genderShort: { m: 'M', f: 'W' }
	},
	filters: {
		decade: 'Active in',
		allDecades: 'All decades',
		decadeItem: '{decade}s',
		country: 'Country',
		allCountries: 'All countries',
		sport: 'Sport',
		allSports: 'All sports',
		search: 'Search…',
		findAthlete: 'Find an athlete',
		findCountry: 'Find a country',
		findSport: 'Find a sport',
		clearSearch: 'Clear search',
		noMatches: 'Nothing matches “{query}”.',
		noResults: 'No matches',
		resultCount: '{shown} of {total}',
		rankNote: 'In brackets: the overall rank.'
	},
	notFound: {
		title: 'Page not found',
		message: "This page doesn't exist, or it has moved.",
		home: 'To the ranking',
		errorTitle: 'Something went wrong',
		errorMessage: 'The page could not be shown. Try reloading it.',
		loading: 'Loading…',
		loadError: 'The data could not be loaded. Try reloading the page.',
		athlete: 'No such athlete',
		sport: 'No such sport',
		toRanking: 'Back to the ranking',
		toSports: 'All sports'
	},
	groups: {
		countries: 'Countries',
		countriesIntro:
			'Every country with athletes in the ranking, ordered by its highest-ranked athlete. An athlete counts for every country they competed for.',
		decades: 'Decades',
		decadesIntro:
			'Every decade, newest first. An athlete belongs to each decade their elite years overlap.',
		decadesNote:
			'Ranks are for whole careers, not for the decade: an athlete appears in every decade they were active with the same all-time rank. Messi leads the 2000s too, though his best years came later.',
		counts: '{n} athletes · {m} men · {w} women',
		columns: {
			country: 'Country',
			decade: 'Decade',
			athletes: 'Athletes',
			men: 'Men',
			women: 'Women',
			best: 'Highest ranked'
		},
		backCountries: '← All countries',
		backDecades: '← All decades',
		noCountry: 'No such country',
		noDecade: 'No such decade'
	},
	sports: {
		heading: 'Sports',
		intro:
			"Every sport in the ranking, for men and women separately, ordered by how much the sport's reach multiplies an athlete's score at your current settings. The best ever in the biggest sport keeps the whole score; the same dominance in a small, narrow sport keeps less.",
		back: '← All sports',
		columns: {
			sport: 'Sport',
			athletes: 'Athletes',
			pool: 'Player pool',
			reach: 'Global reach',
			money: 'Money',
			factor: 'Multiplier'
		},
		estimates: 'estimated values',
		regional:
			'Regional sport: played seriously in only a few countries, so it can be filtered out of the ranking.',
		factorLine: "With {ranking}, an athlete's score is multiplied by {factor}.",
		scaleP: 'Log scale: 100,000 players score 0, 250 million score 100.',
		scaleB: 'Linear: 200 nations (essentially every country) score 100.',
		scaleE: 'Log scale: $20,000 scores 0, $20 million scores 100. Off by default.',
		raw: {
			practitioners: 'players worldwide',
			nations: 'nations at the world championship',
			earnings: 'a year for the ~50th best-paid athlete'
		},
		basis: 'How it is counted',
		sources: 'Sources',
		noSources: 'No sources yet.',
		confidence: { sourced: 'sourced', derived: 'derived', estimate: 'estimate' },
		confidenceHelp: {
			sourced: 'The sources state this number.',
			derived: 'Calculated from the cited figures, as described above.',
			estimate: 'An informed judgement with little hard data behind it.'
		},
		athletes: 'Athletes in the ranking',
		rank: 'Overall rank'
	},
	athlete: {
		back: '← {page}',
		rank: '#{rank} of {n} in the Balanced ranking',
		score: 'Score {score}',
		career: 'Elite years',
		active: 'active',
		scores: 'How dominant',
		sport: 'How far the sport reaches',
		sportHelp: 'Measured for the sport and gender, the same for every athlete in it.',
		atYourSettings: '#{rank} at your settings',
		why: 'Why this rank',
		byPreset: 'Rank by preset',
		presetRank: '{preset} ranks them higher: #{rank}.',
		presetRankBest: '{preset} ranks them highest: #{rank}.',
		note: {
			bestPreset: '',
			smallSport:
				'Among the most dominant athletes in their sport, which has a smaller reach than the biggest sports: at your settings it multiplies the score by ×{factor}.',
			shortCareer: 'An exceptional peak over a short career ({years} years at the elite level).',
			icon: 'Mattered far beyond their sport, which cultural impact (off at your settings) would reward.',
			richSport: 'Their sport pays its stars well, which money (off at your settings) would reward.'
		},
		factorLine: "At your settings, {sport} multiplies the athlete's score by {factor}.",
		notCounted: 'not counted at your settings',
		story: 'Career',
		achievements: 'Achievements',
		source: 'source',
		wikipedia: 'Wikipedia',
		photo: 'Photo: {author}, {license}',
		researched: 'Researched {date}',
		report: 'Report an error or suggest a change'
	},
	signin: {
		title: 'Sign in',
		intro: 'With an account you can:',
		benefits: [
			'say that an athlete should rank higher or lower, and why',
			'read what others think of a placement',
			'report an error straight from the athlete’s page',
			'follow what happens to what you sent'
		],
		emailOnly: 'We only use your email for this: no newsletters, nothing shared.',
		accept: 'By signing in you accept the {terms} and the {privacy}.',
		termsLink: 'terms of service',
		privacyLink: 'privacy policy',
		google: 'Continue with Google',
		or: 'or get a code by email',
		email: 'Email',
		sendCode: 'Send code',
		sending: 'Sending…',
		codeSent: 'We sent a six-digit code to {email}. It is valid for 10 minutes.',
		code: 'Code',
		verify: 'Sign in',
		otherEmail: 'Use another email',
		wrongCode: "That code didn't work. Check it, or ask for a new one.",
		sendFailed: "We couldn't send the code right now. Try again later, or sign in with Google.",
		tooMany: 'Too many attempts. Wait a minute and try again.',
		locked: 'Too many wrong codes. Ask for a new one.',
		blocked: 'This account has been blocked.',
		failed: 'Something went wrong. Try again.',
		privacy: 'What we store and why'
	},
	feedback: {
		title: 'Feedback',
		titleAthlete: 'Feedback on {name}',
		intro:
			'Spotted an error, a missing athlete or a placement that looks wrong? Tell us. Every report is read and checked against the sources before anything changes.',
		kind: 'What is it about?',
		kinds: {
			'missing-athlete': 'A missing athlete',
			'fact-error': 'An error in the facts or the story',
			placement: 'A placement that looks wrong',
			dimension: 'Something the ranking should take into account',
			other: 'Something else'
		},
		body: 'Your report',
		placeholder: 'What is wrong, and where can it be checked?',
		send: 'Send',
		sending: 'Sending…',
		sent: 'Thanks! You can follow your report on your account page.',
		another: 'Send another',
		signInFirst: 'Sign in to send feedback',
		failed: "Your report couldn't be sent. Try again.",
		limit: "That's the most reports one person can send in a day. Thanks for all the help!",
		missingAthlete: 'Missing an athlete? Tell us',
		disagree: 'Disagree with a placement? Open the athlete and tell us why.'
	},
	account: {
		title: 'Your account',
		signedInAs: 'Signed in as {email}',
		mine: 'Your reports',
		none: "You haven't sent anything yet.",
		about: 'About {name}',
		status: {
			new: 'Received',
			accepted: 'Accepted',
			rejected: 'Not changed',
			done: 'Done',
			hidden: 'Removed'
		},
		signOut: 'Sign out',
		admin: 'Admin',
		votes: 'Your votes',
		noVotes: "You haven't voted on any athlete yet.",
		deleteHeading: 'Delete your account',
		deleteText: 'This deletes your account and everything you have sent. It cannot be undone.',
		delete: 'Delete my account',
		deleteConfirm: 'Delete your account and all your reports for good?',
		deleteYes: 'Yes, delete',
		cancel: 'Cancel',
		deleted: 'Your account has been deleted.',
		failed: 'Something went wrong. Try again.'
	},
	privacy: {
		title: 'Privacy',
		description: 'What Top Athletes stores about you when you sign in, why, and how to delete it.'
	},
	terms: {
		title: 'Terms of service',
		description: 'The terms for signing in to Top Athletes to vote and send feedback.'
	},
	talk: {
		vote: { higher: 'Should rank higher', lower: 'Should rank lower' },
		yours: 'Your vote: {direction}',
		reason: 'Why? Your reason is shown to signed-in visitors, without your name.',
		placeholder: 'What makes you think so?',
		needMore: '{n} more characters',
		send: 'Send',
		cancel: 'Cancel',
		change: 'Change',
		withdraw: 'Withdraw',
		signIn: 'Sign in to vote',
		labels: { 'talked-about': 'Talked about', debated: 'Debated' },
		votes: '{n} votes',
		whatPeopleSay: 'What people say',
		signInToRead: 'Sign in to read what people say',
		noneYet: 'No one has said anything yet.',
		limit: "That's the most votes one person can cast in a day.",
		failed: "Your vote couldn't be saved. Try again.",
		hintRank: 'Think the rank is wrong? Say why.',
		hintFlag: 'See an error? Use the {flag} beside each section.',
		hintClose: 'Got it'
	},
	flag: {
		label: 'Report something wrong or missing: {section}',
		prompt: 'What is wrong or missing?',
		send: 'Send',
		sending: 'Sending…',
		sent: 'Thanks! You can follow it on your account page.',
		signIn: 'Sign in to report',
		cancel: 'Cancel',
		failed: "Your report couldn't be sent. Try again.",
		limit: "That's the most reports one person can send in a day."
	},
	sections: {
		summary: 'Summary',
		career: 'Career facts',
		story: 'Career story',
		scores: 'Scores',
		sport: 'Sport',
		achievements: 'Achievements',
		photo: 'Photo'
	},
	admin: {
		title: 'Admin',
		feedback: 'Feedback',
		users: 'Users',
		mail: 'Email',
		votes: 'Votes',
		noVotes: 'No votes yet.',
		hidden: 'hidden',
		unhide: 'Show again',
		votesOn: 'Votes on {name}',
		allOpen: 'All but hidden',
		allKinds: 'All kinds',
		filter: 'Filter',
		includeBanned: 'Include banned users',
		none: 'Nothing here.',
		by: '{name} ({email})',
		banned: 'banned',
		note: 'Note (shown to the author)',
		save: 'Save',
		hide: 'Hide',
		delete: 'Delete',
		ban: 'Ban author',
		banUser: 'Ban',
		banReason: 'Reason',
		unban: 'Unban',
		reports: 'Reports',
		joined: 'Joined',
		deleteUser: 'Delete user',
		confirmDeleteUser: 'Delete {name} and all their reports for good?',
		confirm: 'Yes, delete',
		cancel: 'Cancel',
		done: 'Done.',
		mailIntro:
			'Sign-in codes are sent through a Gmail account connected here. Until one is, they are only written to the server log.',
		connectedAs: 'Sending as {email}, connected {date}.',
		notConnected: 'No sender connected: codes go to the server log only.',
		connect: 'Connect a Gmail account',
		reconnect: 'Reconnect',
		disconnect: 'Disconnect',
		test: 'Send a test email to me',
		testSent: 'Test email sent to {email}.',
		connected: 'Connected.',
		problems: {
			denied: 'Google was not given permission.',
			state: 'The answer from Google did not match. Try again.',
			failed: 'Connecting failed (see the server log). Make sure "send email" is allowed.'
		}
	}
};

const sv: Translations = {
	meta: {
		title: 'Toppidrottare',
		description:
			'Tidernas största idrottare, rankade med en öppen modell där du själv väljer viktningen.',
		sportDescription:
			'{name}: hur många som utövar idrotten, i hur många länder, hur det värderar dess idrottare i rankningen, och dess största idrottare.',
		methodDescription:
			'Så fungerar rankningen: dominans viktad efter idrottens räckvidd, alla reglage med standardvärden, och varför.',
		aboutDescription:
			'Om Top Athletes: varför sidan finns, hur datan tas fram, vem som står bakom den och vad den är byggd med.'
	},
	navbar: {
		tune: 'Justera',
		ranking: 'Topp {n}',
		sports: 'Idrotter',
		countries: 'Länder',
		decades: 'Decennier',
		darkMode: 'Mörkt läge',
		lightMode: 'Ljust läge',
		swedish: 'Svenska',
		english: 'English',
		menu: 'Meny',
		closeMenu: 'Stäng menyn',
		signIn: 'Logga in',
		account: 'Ditt konto'
	},
	front: {
		title: 'Vem är tidernas största idrottare?',
		intro:
			'Messi eller Phelps? Bolt eller Bradman? Det beror på vad du värderar, så här bestämmer du. Väg dominans mot idrottens storlek, släng in pengar eller berömmelse, och se {n} idrottare från {sports} idrotter byta plats framför dig.',
		top: 'Topp fem just nu',
		atYourSettings: 'med dina inställningar',
		seeAll: 'Se alla {n}',
		join: {
			text: 'Håller du inte med om en placering? Logga in för att säga vilka idrottare som borde rankas högre eller lägre, och varför, och för att läsa vad andra tycker.',
			link: 'Logga in',
			signedIn:
				'Håller du inte med om en placering? Öppna en idrottare och säg varför, eller rapportera ett fel där.'
		},
		sections: {
			ranking: {
				title: 'Topp {top}',
				description: 'Hela rankningen, med filter, sökning och rattarna för att vikta om den'
			},
			sports: {
				title: 'Idrotter',
				description: '{sports} idrotter: hur många som utövar dem, var, och vem som dominerade'
			},
			countries: {
				title: 'Länder',
				description: 'Hitta ditt land och dess största idrottare'
			},
			decades: { title: 'Decennier', description: 'Vem dominerade 1930-talet, eller 2010-talet?' },
			method: {
				title: 'Så fungerar det',
				description: 'Modellen, varje ratt och vad som medvetet lämnats utanför'
			}
		}
	},
	home: {
		heading: 'Tidernas största idrottare',
		intro:
			'En rankning byggd på hur dominant varje idrottare var, viktad efter idrottens storlek och globala spridning. Ändra viktningen, eller lägg till pengar och kulturell betydelse, och se hur listan förändras.'
	},
	controls: {
		show: 'Justera rankningen',
		hide: 'Stäng',
		custom: 'Egen (▲▼ placeringar flyttade mot Balanserad)',
		weights: 'Vikter',
		weightsHelp:
			'Det är bara balansen mellan vikterna som spelar roll. Reglaget stänger av en vikt.',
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
			label: 'Dominans: topp eller uthållighet',
			help: 'Topp är hur dominanta de var när de var som bäst: titlar i förhållande till de chanser idrotten ger, och marginalen till rivalerna. Uthållighet är hur många år de höll sig i toppen.',
			peak: 'Topp',
			longevity: 'Uthållighet',
			peakLong: 'Topp: när de var som bäst (titlar, marginal till rivalerna)',
			longevityLong: 'Uthållighet: år i toppen'
		},
		eraCorrection: {
			label: 'Epokjustering',
			help: 'Före tv-pengarna betalade idrotterna ungefär lika, så äldre karriärer bedöms inte efter dagens pengar.'
		},
		fieldDepth: {
			label: 'Konkurrensdjup',
			help: 'Räkna ned epoker med tunn konkurrens: få nationer, segregation, amatörregler. Avstängd som standard.'
		},
		gender: { label: 'Kön', all: 'Alla', m: 'Män', f: 'Kvinnor' },
		resetDefaults: 'Tillbaka till Balanserad',
		share: 'Dela inställningar',
		copied: 'Länken är kopierad',
		copyThis: 'Kopiera länken:',
		fromLink: 'från en delad länk',
		off: 'av',
		on: 'på',
		noEffect: 'Påverkar inte med de här inställningarna.',
		split: '{peak} % topp · {longevity} % uthållighet',
		presets: 'Förval',
		customPreset: 'Eget',
		preset: {
			default: {
				label: 'Balanserad',
				hint: 'Vår rankning: dominans vägd mot hur stor och global idrotten är.'
			},
			dominance: {
				label: 'Ren dominans',
				hint: 'Bara hur långt över sina rivaler varje idrottare var, oavsett idrott.'
			},
			peak: { label: 'Toppformen', hint: 'Bara hur dominanta de var när de var som bäst.' },
			depth: {
				label: 'Djupast konkurrens',
				hint: 'Balanserad, med konkurrensdjup på: epoker med tunn konkurrens räknas lägre.'
			},
			stage: {
				label: 'Största scenen',
				hint: 'Dominans, med mer vikt på idrotter som hela världen utövar.'
			},
			icons: {
				label: 'Ikoner',
				hint: 'Kulturell betydelse uppskruvad: vilka som betydde mycket utanför sin idrott.'
			},
			fame: {
				label: 'Pengar och berömmelse',
				hint: 'Pengar och kulturell betydelse på: den kommersiella blicken.'
			}
		}
	},
	explain: {
		howHeading: 'Så fungerar rankningen',
		readMore: 'Alla reglage, standardvärden och varför →',
		how: [
			'Dominans: hur långt över sina rivaler idrottaren var, bedömt inom den egna idrotten och det egna könet. Den väger samman topp (titlar och marginal till rivalerna när idrottaren var som bäst) och uthållighet (år i toppen), {peak}/{longevity} som standard. Bara toppen av skalan räknas egentligen: 97 är värt mycket mer än 90.',
			'Idrottens räckvidd viktar sedan poängen: hur många som utövar den organiserat och hur många nationer som tävlar på världsnivå. Den bästa någonsin i den största idrotten behåller hela poängen; samma dominans i en liten, smal idrott behåller mindre.',
			'Pengar och kulturell betydelse är avstängda som standard. Slå på dem för att belöna idrotter som betalar sina bästa bra (mätt per idrott, aldrig utifrån idrottarens egna inkomster) eller idrottare som betydde mycket utanför sin idrott.',
			'Epokjustering och konkurrensdjup tar hänsyn till historien: äldre karriärer bedöms inte efter dagens pengar, och epoker med tunn konkurrens kan räknas ned (avstängt som standard).',
			'Män och kvinnor mäts mot sitt eget fält: damfotboll har sitt eget antal utövare och sin egen räckvidd.'
		]
	},
	credits: {
		heading: 'Bildkällor',
		intro:
			'Alla foton kommer från Wikimedia Commons och används enligt sina fria licenser. Beskurna versioner behåller originalets licens.',
		photo: 'Foto',
		via: 'via Wikimedia Commons'
	},
	footer: {
		about: 'Om',
		method: 'Så fungerar det',
		github: 'GitHub',
		feedback: 'Synpunkter',
		privacy: 'Integritet'
	},
	list: {
		up: 'Upp {n} jämfört med Balanserad',
		down: 'Ned {n} jämfört med Balanserad',
		empty: 'Inga idrottare matchar filtren.',
		count: '{n} idrottare',
		columns: {
			rank: '#',
			name: 'Idrottare',
			sport: 'Idrott',
			country: 'Land',
			gender: 'Kön',
			career: 'Elitår',
			score: 'Poäng'
		},
		genderShort: { m: 'M', f: 'K' }
	},
	filters: {
		decade: 'Aktiv under',
		allDecades: 'Alla decennier',
		decadeItem: '{decade}-talet',
		country: 'Land',
		allCountries: 'Alla länder',
		sport: 'Idrott',
		allSports: 'Alla idrotter',
		search: 'Sök…',
		findAthlete: 'Hitta en idrottare',
		findCountry: 'Hitta ett land',
		findSport: 'Hitta en idrott',
		clearSearch: 'Rensa sökningen',
		noMatches: 'Inget matchar ”{query}”.',
		noResults: 'Inga träffar',
		resultCount: '{shown} av {total}',
		rankNote: 'Inom parentes: placeringen totalt.'
	},
	notFound: {
		title: 'Sidan finns inte',
		message: 'Sidan finns inte, eller så har den flyttats.',
		home: 'Till rankningen',
		errorTitle: 'Något gick fel',
		errorMessage: 'Sidan kunde inte visas. Prova att ladda om den.',
		loading: 'Laddar …',
		loadError: 'Datan kunde inte hämtas. Prova att ladda om sidan.',
		athlete: 'Idrottaren finns inte',
		sport: 'Idrotten finns inte',
		toRanking: 'Tillbaka till rankningen',
		toSports: 'Alla idrotter'
	},
	groups: {
		countries: 'Länder',
		countriesIntro:
			'Alla länder med idrottare i rankningen, ordnade efter sin högst rankade idrottare. En idrottare räknas för varje land den tävlat för.',
		decades: 'Decennier',
		decadesIntro:
			'Alla decennier, det senaste först. En idrottare hör till varje decennium som dess elitår överlappar.',
		decadesNote:
			'Placeringarna gäller hela karriären, inte decenniet: en idrottare visas i varje decennium den var aktiv, med samma placering totalt. Messi leder även 2000-talet, fast hans bästa år kom senare.',
		counts: '{n} idrottare · {m} män · {w} kvinnor',
		columns: {
			country: 'Land',
			decade: 'Decennium',
			athletes: 'Idrottare',
			men: 'Män',
			women: 'Kvinnor',
			best: 'Högst rankad'
		},
		backCountries: '← Alla länder',
		backDecades: '← Alla decennier',
		noCountry: 'Landet finns inte',
		noDecade: 'Decenniet finns inte'
	},
	sports: {
		heading: 'Idrotter',
		intro:
			'Alla idrotter i rankningen, för män och kvinnor var för sig, ordnade efter hur mycket idrottens räckvidd multiplicerar en idrottares poäng med dina nuvarande inställningar. Den bästa någonsin i den största idrotten behåller hela poängen; samma dominans i en liten, smal idrott behåller mindre.',
		back: '← Alla idrotter',
		columns: {
			sport: 'Idrott',
			athletes: 'Idrottare',
			pool: 'Antal utövare',
			reach: 'Global spridning',
			money: 'Pengar',
			factor: 'Multiplikator'
		},
		estimates: 'uppskattade värden',
		regional:
			'Regional idrott: utövas på allvar i bara några länder, så den kan filtreras bort ur rankningen.',
		factorLine: 'Med {ranking} multipliceras en idrottares poäng med {factor}.',
		scaleP: 'Logaritmisk skala: 100 000 utövare ger 0, 250 miljoner ger 100.',
		scaleB: 'Linjär: 200 nationer (i princip alla länder) ger 100.',
		scaleE:
			'Logaritmisk skala: 20 000 dollar ger 0, 20 miljoner dollar ger 100. Avstängd som standard.',
		raw: {
			practitioners: 'utövare i världen',
			nations: 'nationer på VM',
			earnings: 'per år för ungefär den 50:e bäst betalda'
		},
		basis: 'Hur det räknas',
		sources: 'Källor',
		noSources: 'Inga källor ännu.',
		confidence: { sourced: 'källbelagt', derived: 'härlett', estimate: 'uppskattning' },
		confidenceHelp: {
			sourced: 'Källorna anger det här talet.',
			derived: 'Beräknat från de angivna siffrorna, som beskrivs ovan.',
			estimate: 'En kvalificerad bedömning med lite hårda data bakom.'
		},
		athletes: 'Idrottare i rankningen',
		rank: 'Placering totalt'
	},
	athlete: {
		back: '← {page}',
		rank: 'Nr {rank} av {n} i rankningen Balanserad',
		score: 'Poäng {score}',
		career: 'Elitår',
		active: 'aktiv',
		scores: 'Hur dominant',
		sport: 'Hur långt idrotten når',
		sportHelp: 'Mäts för idrotten och könet, lika för alla idrottare i den.',
		atYourSettings: 'Nr {rank} med dina inställningar',
		why: 'Varför den här placeringen',
		byPreset: 'Placering per förval',
		presetRank: '{preset} rankar dem högre: nr {rank}.',
		presetRankBest: '{preset} rankar dem högst: nr {rank}.',
		note: {
			bestPreset: '',
			smallSport:
				'En av de mest dominanta i sin idrott, som har mindre räckvidd än de största idrotterna: med dina inställningar multipliceras poängen med ×{factor}.',
			shortCareer: 'En exceptionell topp under en kort karriär ({years} år på elitnivå).',
			icon: 'Betydde mycket utanför sin idrott, vilket kulturell betydelse (av med dina inställningar) skulle belöna.',
			richSport:
				'Idrotten betalar sina stjärnor bra, vilket pengar (av med dina inställningar) skulle belöna.'
		},
		factorLine: 'Med dina inställningar multiplicerar {sport} idrottarens poäng med {factor}.',
		notCounted: 'räknas inte med dina inställningar',
		story: 'Karriär',
		achievements: 'Meriter',
		source: 'källa',
		wikipedia: 'Wikipedia',
		photo: 'Foto: {author}, {license}',
		researched: 'Researchad {date}',
		report: 'Rapportera ett fel eller föreslå en ändring'
	},
	signin: {
		title: 'Logga in',
		intro: 'Med ett konto kan du:',
		benefits: [
			'säga att en idrottare borde rankas högre eller lägre, och varför',
			'läsa vad andra tycker om en placering',
			'rapportera ett fel direkt från idrottarens sida',
			'följa vad som händer med det du skickat'
		],
		emailOnly: 'Vi använder bara din e-post till det här: inga nyhetsbrev, inget delas.',
		accept: 'Genom att logga in godkänner du {terms} och {privacy}.',
		termsLink: 'användarvillkoren',
		privacyLink: 'integritetspolicyn',
		google: 'Fortsätt med Google',
		or: 'eller få en kod via e-post',
		email: 'E-post',
		sendCode: 'Skicka kod',
		sending: 'Skickar…',
		codeSent: 'Vi har skickat en sexsiffrig kod till {email}. Den gäller i 10 minuter.',
		code: 'Kod',
		verify: 'Logga in',
		otherEmail: 'Använd en annan e-post',
		wrongCode: 'Koden fungerade inte. Kontrollera den, eller be om en ny.',
		sendFailed:
			'Vi kunde inte skicka koden just nu. Försök igen senare, eller logga in med Google.',
		tooMany: 'För många försök. Vänta en minut och försök igen.',
		locked: 'För många felaktiga koder. Be om en ny.',
		blocked: 'Det här kontot har stängts av.',
		failed: 'Något gick fel. Försök igen.',
		privacy: 'Vad vi sparar och varför'
	},
	feedback: {
		title: 'Synpunkter',
		titleAthlete: 'Synpunkter på {name}',
		intro:
			'Har du hittat ett fel, en idrottare som saknas eller en placering som verkar fel? Berätta. Varje rapport läses och kontrolleras mot källorna innan något ändras.',
		kind: 'Vad gäller det?',
		kinds: {
			'missing-athlete': 'En idrottare som saknas',
			'fact-error': 'Ett fel i fakta eller karriärtexten',
			placement: 'En placering som verkar fel',
			dimension: 'Något som rankningen borde ta hänsyn till',
			other: 'Något annat'
		},
		body: 'Din rapport',
		placeholder: 'Vad är fel, och var kan det kontrolleras?',
		send: 'Skicka',
		sending: 'Skickar…',
		sent: 'Tack! Du kan följa din rapport på din kontosida.',
		another: 'Skicka en till',
		signInFirst: 'Logga in för att skicka synpunkter',
		failed: 'Din rapport kunde inte skickas. Försök igen.',
		limit: 'Det är max antal rapporter per person och dag. Tack för all hjälp!',
		missingAthlete: 'Saknar du en idrottare? Berätta',
		disagree: 'Håller du inte med om en placering? Öppna idrottaren och säg varför.'
	},
	account: {
		title: 'Ditt konto',
		signedInAs: 'Inloggad som {email}',
		mine: 'Dina rapporter',
		none: 'Du har inte skickat något än.',
		about: 'Om {name}',
		status: {
			new: 'Mottagen',
			accepted: 'Godkänd',
			rejected: 'Inte ändrad',
			done: 'Klar',
			hidden: 'Borttagen'
		},
		signOut: 'Logga ut',
		admin: 'Admin',
		votes: 'Dina röster',
		noVotes: 'Du har inte röstat på någon idrottare än.',
		deleteHeading: 'Radera ditt konto',
		deleteText: 'Det här raderar ditt konto och allt du har skickat. Det går inte att ångra.',
		delete: 'Radera mitt konto',
		deleteConfirm: 'Radera ditt konto och alla dina rapporter för gott?',
		deleteYes: 'Ja, radera',
		cancel: 'Avbryt',
		deleted: 'Ditt konto har raderats.',
		failed: 'Något gick fel. Försök igen.'
	},
	privacy: {
		title: 'Integritet',
		description: 'Vad Top Athletes sparar om dig när du loggar in, varför och hur du raderar det.'
	},
	terms: {
		title: 'Användarvillkor',
		description: 'Villkoren för att logga in på Top Athletes för att rösta och skicka synpunkter.'
	},
	talk: {
		vote: { higher: 'Borde rankas högre', lower: 'Borde rankas lägre' },
		yours: 'Din röst: {direction}',
		reason: 'Varför? Din motivering visas för inloggade besökare, utan ditt namn.',
		placeholder: 'Vad får dig att tycka så?',
		needMore: '{n} tecken till',
		send: 'Skicka',
		cancel: 'Avbryt',
		change: 'Ändra',
		withdraw: 'Ta tillbaka',
		signIn: 'Logga in för att rösta',
		labels: { 'talked-about': 'Omtalad', debated: 'Omdebatterad' },
		votes: '{n} röster',
		whatPeopleSay: 'Vad folk säger',
		signInToRead: 'Logga in för att läsa vad folk säger',
		noneYet: 'Ingen har sagt något än.',
		limit: 'Det är max antal röster per person och dag.',
		failed: 'Din röst kunde inte sparas. Försök igen.',
		hintRank: 'Tycker du att placeringen är fel? Säg varför.',
		hintFlag: 'Ser du ett fel? Använd {flag} vid varje avsnitt.',
		hintClose: 'Uppfattat'
	},
	flag: {
		label: 'Rapportera något som är fel eller saknas: {section}',
		prompt: 'Vad är fel eller saknas?',
		send: 'Skicka',
		sending: 'Skickar…',
		sent: 'Tack! Du kan följa den på din kontosida.',
		signIn: 'Logga in för att rapportera',
		cancel: 'Avbryt',
		failed: 'Din rapport kunde inte skickas. Försök igen.',
		limit: 'Det är max antal rapporter per person och dag.'
	},
	sections: {
		summary: 'Sammanfattning',
		career: 'Karriärfakta',
		story: 'Karriärtext',
		scores: 'Poäng',
		sport: 'Idrott',
		achievements: 'Meriter',
		photo: 'Foto'
	},
	admin: {
		title: 'Admin',
		feedback: 'Synpunkter',
		users: 'Användare',
		mail: 'E-post',
		votes: 'Röster',
		noVotes: 'Inga röster än.',
		hidden: 'dold',
		unhide: 'Visa igen',
		votesOn: 'Röster på {name}',
		allOpen: 'Alla utom dolda',
		allKinds: 'Alla typer',
		filter: 'Filtrera',
		includeBanned: 'Ta med avstängda användare',
		none: 'Inget här.',
		by: '{name} ({email})',
		banned: 'avstängd',
		note: 'Anteckning (visas för avsändaren)',
		save: 'Spara',
		hide: 'Dölj',
		delete: 'Radera',
		ban: 'Stäng av avsändaren',
		banUser: 'Stäng av',
		banReason: 'Anledning',
		unban: 'Häv avstängning',
		reports: 'Rapporter',
		joined: 'Gick med',
		deleteUser: 'Radera användaren',
		confirmDeleteUser: 'Radera {name} och alla rapporter för gott?',
		confirm: 'Ja, radera',
		cancel: 'Avbryt',
		done: 'Klart.',
		mailIntro:
			'Inloggningskoder skickas via ett Gmail-konto som kopplas här. Tills dess skrivs de bara till serverns logg.',
		connectedAs: 'Skickar som {email}, kopplat {date}.',
		notConnected: 'Ingen avsändare kopplad: koderna hamnar bara i serverns logg.',
		connect: 'Koppla ett Gmail-konto',
		reconnect: 'Koppla om',
		disconnect: 'Koppla från',
		test: 'Skicka ett testmejl till mig',
		testSent: 'Testmejl skickat till {email}.',
		connected: 'Kopplat.',
		problems: {
			denied: 'Google fick inte tillstånd.',
			state: 'Svaret från Google stämde inte. Försök igen.',
			failed:
				'Kopplingen misslyckades (se serverns logg). Kontrollera att "skicka e-post" är tillåtet.'
		}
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
