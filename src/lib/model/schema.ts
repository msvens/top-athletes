/**
 * The shape of everything in `data/`. Shared by the data scripts (which validate the files)
 * and the app (which reads them at build time).
 */
import { z } from 'zod';

export const GENDERS = ['m', 'f'] as const;
export type Gender = (typeof GENDERS)[number];

export const CATEGORIES = [
	'team',
	'racket',
	'combat',
	'athletics',
	'aquatics',
	'winter',
	'motor',
	'cycling',
	'gymnastics',
	'target',
	'other'
] as const;

/** Hand-maintained names (sports, countries): always both languages. */
const Localized = z.object({ en: z.string().min(1), sv: z.string().min(1) }).strict();
export type Localized = z.infer<typeof Localized>;

/**
 * Researched athlete text. Written in English by research; Swedish is added by the separate
 * translate step, so it may be missing for a while. The site falls back to English
 * (`localize`), and `pnpm data:report` lists what is untranslated.
 */
const Text = z.object({ en: z.string().min(1), sv: z.string().min(1).optional() }).strict();
export type Text = z.infer<typeof Text>;

const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'lowercase-kebab-case');

/**
 * One raw, sourced measurement for a sport × gender. `estimate` values are placeholders until
 * researched; `sourced` values must cite at least one source (checked in crossCheck).
 */
export const SportValue = z
	.object({
		value: z.number().positive(),
		/** What was counted and how; English first, Swedish added by the translate step. */
		basis: Text,
		sources: z.array(z.url()),
		/** sourced: the sources state the number. derived: calculated from cited figures.
		 * estimate: an informed judgement with little hard data. */
		confidence: z.enum(['sourced', 'derived', 'estimate'])
	})
	.strict();
export type SportValue = z.infer<typeof SportValue>;

export const SportValues = z
	.object({
		/** Regular participants worldwide (people). */
		practitioners: SportValue,
		/** National federations that entered the latest world championship (or equivalent). */
		nations: SportValue,
		/** Annual competition earnings (prize + salary) of about the 50th-best-paid athlete, USD. */
		earnings: SportValue
	})
	.strict();
export type SportValues = z.infer<typeof SportValues>;

export const Sport = z
	.object({
		id: slug,
		name: Localized,
		category: z.enum(CATEGORIES),
		/** Played seriously in only a few countries (NFL, MLB, NHL, cricket...): filterable. */
		regional: z.boolean(),
		/** Athletes compete in separate events or weight classes (athletics, swimming, boxing…):
		 * the best ever in each event can rank high, so peak caps are wider (rubric "Scarcity"). */
		multiEvent: z.boolean().optional(),
		values: z
			.object({ m: SportValues.optional(), f: SportValues.optional() })
			.strict()
			.refine((v) => v.m || v.f, 'at least one of m/f'),
		notes: z.string().optional()
	})
	.strict();
export type Sport = z.infer<typeof Sport>;

export const Sports = z.array(Sport);

const Score = z
	.object({
		value: z.number().int().min(0).max(100),
		rationale: Text
	})
	.strict();

export const Athlete = z
	.object({
		/** Wikidata QID: the athlete's identity. */
		id: z.string().regex(/^Q\d+$/),
		slug,
		name: z.string().min(1),
		/** The tl;dr: what the athlete did relative to their rivals, lever-neutral (rubric
		 * "Summary"). */
		summary: Text,
		/** The career in our own words, 120–200 words, every fact confirmed by the athlete's
		 * Wikipedia article, lever-neutral (rubric "Career story"). Optional until every athlete
		 * has one. */
		story: Text.optional(),
		sport: slug,
		discipline: Text.optional(),
		gender: z.enum(GENDERS),
		countries: z.array(z.string().regex(/^[A-Z]{3}$/)).min(1),
		career: z
			.object({
				start: z.number().int().min(1850),
				/** null = still active */
				end: z.number().int().min(1850).nullable(),
				/** Why the years at the elite level really span more than 25 (rubric "Career"). */
				note: Text.optional()
			})
			.strict(),
		scores: z
			.object({
				peak: Score,
				longevity: Score,
				fieldDepth: Score,
				culturalImpact: Score
			})
			.strict(),
		achievements: z.array(z.object({ text: Text, source: z.url() }).strict()).min(1),
		wikipedia: z.object({ en: z.string().min(1), sv: z.string().min(1).optional() }).strict(),
		/** Photo from Wikimedia Commons, written by `pnpm data:enrich`. */
		image: z
			.object({
				/** Commons file name. Set by hand with `override: true` to replace the Wikidata image. */
				file: z.string().min(1),
				override: z.boolean().optional(),
				page: z.url(),
				author: z.string().min(1),
				authorUrl: z.url().nullable(),
				license: z.string().min(1),
				licenseUrl: z.url().nullable(),
				/** Focal point for the crops (fractions of width and height), and how far to zoom in on
				 * it (2 = half the largest crop; for a small figure or one face in a group); default:
				 * attention crop. */
				crop: z
					.object({
						x: z.number().min(0).max(1),
						y: z.number().min(0).max(1),
						zoom: z.number().min(1).max(10).optional()
					})
					.strict()
					.optional(),
				/** What the renditions in static/photos/<slug>/ were made from (file + crop). */
				rendered: z.string()
			})
			.strict()
			.optional(),
		researched: z.iso.date()
	})
	.strict();
export type Athlete = z.infer<typeof Athlete>;

export const Countries = z.record(z.string().regex(/^[A-Z]{3}$/), Localized);
export type Countries = z.infer<typeof Countries>;

export interface Dataset {
	sports: Sport[];
	countries: Countries;
	/** With the file name each athlete was read from, so checks can report it. */
	athletes: { file: string; athlete: Athlete }[];
}
