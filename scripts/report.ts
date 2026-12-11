/**
 * `pnpm data:report [--target 500]`: where the dataset stands. Coverage by gender, era and sport,
 * sport values still estimated, and athletes without a photo. Also writes
 * reports/contact-sheet.html (gitignored): every thumbnail on one page, for spotting bad crops.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { coverage, coverageText, ERAS } from './lib/coverage';
import { loadDataset } from './lib/data';
import {
	lintLongevityBalance,
	lintPeakScarcity,
	untranslated,
	untranslatedSport
} from './lib/lint';

const { values: opt } = parseArgs({ options: { target: { type: 'string', default: '500' } } });
const ROOT = join(import.meta.dirname, '..');
const data = loadDataset();
const athletes = data.athletes.map((a) => a.athlete);
const c = coverage(athletes, data.sports, new Date().getFullYear());

const rows = Object.entries(c.bySport)
	.sort((a, b) => b[1].m + b[1].f - (a[1].m + a[1].f))
	.map(([id, n]) => `  ${id.padEnd(24)} ${String(n.m).padStart(4)} ${String(n.f).padStart(4)}`);
const estimates = data.sports.flatMap((s) =>
	(['m', 'f'] as const).flatMap((g) =>
		Object.entries(s.values[g] ?? {})
			.filter(([, v]) => v.confidence === 'estimate')
			.map(([k]) => `${s.id}.${g}.${k}`)
	)
);
const noPhoto = athletes.filter((a) => !a.image).map((a) => a.slug);
const noStory = athletes.filter((a) => !a.story).length;
const scarcity = lintPeakScarcity(
	athletes,
	new Set(data.sports.filter((s) => s.multiEvent).map((s) => s.id))
);
const longevity = lintLongevityBalance(athletes);
const noSwedish = [
	...athletes.filter((a) => untranslated(a).length > 0).map((a) => a.slug),
	...data.sports.filter((s) => untranslatedSport(s).length > 0).map((s) => `sport:${s.id}`)
];

console.log(
	[
		coverageText(c, Number(opt.target)),
		'',
		`Era:  ${ERAS.map((e) => `${e.id} ${c.byEra[e.id]}`).join('  ')}`,
		'',
		`  ${'sport'.padEnd(24)}  men women`,
		...rows,
		'',
		`Sport values still estimates: ${estimates.length}${estimates.length ? ` (${estimates.slice(0, 8).join(', ')}${estimates.length > 8 ? ', …' : ''})` : ''}`,
		`Without a career story: ${noStory}`,
		`Without a photo: ${noPhoto.length}${noPhoto.length ? ` (${noPhoto.join(', ')})` : ''}`,
		`Peak scarcity problems: ${scarcity.length}${scarcity.length ? `\n${scarcity.map((p) => `  - ${p.slice(0, 140)}`).join('\n')}` : ''}`,
		`Longevity balance problems: ${longevity.length}${longevity.length ? `\n${longevity.map((p) => `  - ${p.slice(0, 90)}`).join('\n')}` : ''}`,
		`Missing Swedish: ${noSwedish.length}${noSwedish.length ? ` (${noSwedish.slice(0, 10).join(', ')}${noSwedish.length > 10 ? ', …' : ''})` : ''}`
	].join('\n')
);

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const cards = athletes
	.map((a) =>
		a.image
			? `<figure><img src="../static/photos/${a.slug}/thumb.webp" alt=""><img class="p" src="../static/photos/${a.slug}/portrait.webp" alt=""><figcaption>${esc(a.name)}<br><small>${esc(a.image.file)}</small></figcaption></figure>`
			: `<figure class="none"><div>no photo</div><figcaption>${esc(a.name)}</figcaption></figure>`
	)
	.join('\n');
mkdirSync(join(ROOT, 'reports'), { recursive: true });
writeFileSync(
	join(ROOT, 'reports', 'contact-sheet.html'),
	`<!doctype html><meta charset="utf-8"><title>Contact sheet</title>
<style>body{font:13px system-ui;margin:16px;display:flex;flex-wrap:wrap;gap:12px}figure{margin:0;width:200px}
img{width:96px;height:96px;border-radius:4px;vertical-align:top}img.p{width:96px;height:120px;margin-left:4px}
.none div{width:96px;height:96px;background:#eee;display:grid;place-items:center;color:#999}small{color:#888;word-break:break-all}</style>
${cards}`
);
console.log(`\nContact sheet: reports/contact-sheet.html`);
