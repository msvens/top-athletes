/**
 * `pnpm data:rank [--gender m|f] [--set key=value ...]`: print the ranking for calibration.
 *
 * Keys for --set: wD wP wB wE wC (weights), b (peak balance), era (era correction),
 * depth (field-depth adjustment). Example: pnpm data:rank --set wE=0 --set b=0.9
 */
import { parseArgs } from 'node:util';
import { buildContext, rankAthletes, type Dimension } from '../src/lib/model/score';
import { DEFAULT_SETTINGS, type Settings } from '../src/lib/model/settings';
import { loadDataset } from './lib/data';

const { values: args } = parseArgs({
	options: {
		gender: { type: 'string' },
		set: { type: 'string', multiple: true, default: [] }
	}
});

function applyOverrides(base: Settings, overrides: string[]): Settings {
	const s: Settings = { ...base, weights: { ...base.weights } };
	for (const o of overrides) {
		const [k, raw] = o.split('=');
		const v = Number(raw);
		if (!Number.isFinite(v)) throw new Error(`--set ${o}: not a number`);
		if (/^w[DPBEC]$/.test(k)) s.weights[k[1] as Dimension] = v;
		else if (k === 'b') s.peakBalance = v;
		else if (k === 'era') s.eraCorrection = v;
		else if (k === 'depth') s.fieldDepth = v;
		else throw new Error(`--set ${o}: unknown key "${k}"`);
	}
	return s;
}

const data = loadDataset();
const settings = applyOverrides(DEFAULT_SETTINGS, args.set);
const ctx = buildContext(data.sports, new Date().getFullYear());
const athletes = data.athletes
	.map((a) => a.athlete)
	.filter((a) => !args.gender || a.gender === args.gender);

const dims: Dimension[] = ['D', 'P', 'B', 'E', 'C'];
const pad = (s: string | number, n: number) => String(s).padEnd(n);
const num = (x: number) => x.toFixed(1).padStart(5);

console.log(
	`weights ${dims.map((d) => `${d}=${settings.weights[d]}`).join(' ')}  ` +
		`peak=${settings.peakBalance} era=${settings.eraCorrection} depth=${settings.fieldDepth}  ` +
		`(E baseline ${ctx.eBaseline.toFixed(1)})\n`
);
console.log(
	`${pad('#', 4)}${pad('athlete', 22)}${pad('sport', 22)}total  ${dims.map((d) => `    ${d}`).join(' ')}`
);
rankAthletes(athletes, settings, ctx).forEach((s, i) => {
	const sport = `${s.athlete.sport}${s.athlete.gender === 'f' ? ' (f)' : ''}`;
	console.log(
		`${pad(i + 1, 4)}${pad(s.athlete.name, 22)}${pad(sport, 22)}${num(s.total)}  ` +
			dims.map((d) => num(s.values[d])).join(' ')
	);
});
