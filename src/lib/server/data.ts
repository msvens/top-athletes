/**
 * Build-time access to data/. Runs only during prerendering (server load functions), so zod and
 * the full athlete files never reach the browser. The files are already checked by
 * `pnpm data:validate`; parsing here keeps the types honest.
 */
import { Athlete, Countries, Sports } from '$lib/model/schema';
import countriesJson from '../../../data/countries.json';
import sportsJson from '../../../data/sports.json';

const athleteFiles = import.meta.glob('../../../data/athletes/*.json', {
	eager: true,
	import: 'default'
});

export const sports = Sports.parse(sportsJson);
export const countries = Countries.parse(countriesJson);
export const athletes = Object.values(athleteFiles).map((raw) => Athlete.parse(raw));
