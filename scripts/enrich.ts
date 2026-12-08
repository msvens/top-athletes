/**
 * `pnpm data:enrich [slug…]`: photos for athletes (all, or the given slugs).
 *
 * Source: the athlete's Wikidata image (P18), or `image.file` when `image.override` is set.
 * Only freely licensed Commons files are used. Each photo becomes two WebP renditions in
 * static/photos/<slug>/ (thumb 96×96, portrait 480×600), cropped around `image.crop`, or by
 * default around the upper third of upright photos and with sharp's attention strategy otherwise. Credits go into the athlete file's `image` block.
 *
 * Idempotent: an athlete whose renditions were made from the same file and crop is skipped, and
 * the encoder settings are fixed, so re-runs don't churn binaries into git history. Downloads are
 * cached in .cache/images/ (gitignored).
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import type { Athlete } from '../src/lib/model/schema';
import { focalRegion, getImageInfo } from './lib/commons';
import { athleteFiles, DATA_DIR } from './lib/data';
import { getEntities } from './lib/wikidata';
import { summarisePerson } from './lib/wikidataParse';

const ROOT = join(import.meta.dirname, '..');
// Not static/athletes/: /athletes/<slug> is the athlete's page, and a folder at the same path
// makes servers that try directories (nginx `$uri/`) answer 403 instead of serving the app.
const STATIC = join(ROOT, 'static', 'photos');
const CACHE = join(ROOT, '.cache', 'images');
const USER_AGENT = 'top-athletes-data-scripts/0.1 (https://github.com/msvens/top-athletes)';

const RENDITIONS = [
	{ name: 'thumb.webp', width: 96, height: 96 },
	{ name: 'portrait.webp', width: 480, height: 600 }
] as const;

type ImageBlock = NonNullable<Athlete['image']>;

/** Default focal point for upright photos without a `crop`: centred, upper third. */
const PORTRAIT_FOCUS = { x: 0.5, y: 0.28 };

async function download(url: string): Promise<Buffer> {
	mkdirSync(CACHE, { recursive: true });
	const cached = join(CACHE, createHash('sha1').update(url).digest('hex'));
	if (existsSync(cached)) return readFileSync(cached);
	for (let attempt = 0; ; attempt++) {
		const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
		if (res.ok) {
			const buf = Buffer.from(await res.arrayBuffer());
			writeFileSync(cached, buf);
			return buf;
		}
		if (res.status !== 429 || attempt >= 4) throw new Error(`${res.status} downloading ${url}`);
		await new Promise((r) => setTimeout(r, 2 ** attempt * 2000));
	}
}

async function render(source: Buffer, slug: string, crop: ImageBlock['crop']) {
	const dir = join(STATIC, slug);
	mkdirSync(dir, { recursive: true });
	// Apply EXIF orientation first, so crops and focal points refer to the upright image.
	// Some Commons JPEGs have minor header flaws ("Invalid SOS parameters") that browsers ignore but
	// libvips rejects in its default strict mode; decode those leniently instead.
	const upright = await sharp(source)
		.rotate()
		.toBuffer()
		.catch(() => sharp(source, { failOn: 'none' }).rotate().toBuffer());
	const { width = 0, height = 0 } = await sharp(upright).metadata();
	// Upright photos of a person almost always have the face in the upper third, and the attention
	// strategy is easily drawn to a bright shirt instead; landscape shots are left to attention.
	const focus = crop ?? (height > width ? PORTRAIT_FOCUS : null);
	for (const r of RENDITIONS) {
		let img = sharp(upright);
		if (focus) {
			img = img
				.extract(focalRegion(width, height, focus, r.width / r.height))
				.resize(r.width, r.height);
		} else {
			img = img.resize(r.width, r.height, { fit: 'cover', position: sharp.strategy.attention });
		}
		await img.webp({ quality: 78, effort: 6 }).toFile(join(dir, r.name));
	}
}

/** Write the athlete file back with `image` placed right after `wikipedia`, keeping key order. */
function saveWithImage(path: string, raw: Record<string, unknown>, image: ImageBlock | undefined) {
	const out: Record<string, unknown> = {};
	for (const [k, v] of Object.entries(raw)) {
		if (k === 'image') continue;
		out[k] = v;
		if (k === 'wikipedia' && image) out.image = image;
	}
	writeFileSync(path, `${JSON.stringify(out, null, '\t')}\n`);
}

const wanted = new Set(process.argv.slice(2));
const files = athleteFiles().filter(
	(f) => wanted.size === 0 || wanted.has(f.replace(/\.json$/, ''))
);
const missing: string[] = [];
let rendered = 0;
let skipped = 0;

for (const file of files) {
	const slug = file.replace(/\.json$/, '');
	const path = join(DATA_DIR, 'athletes', file);
	const raw = JSON.parse(readFileSync(path, 'utf8')) as Record<string, unknown>;
	const athlete = raw as unknown as Athlete;
	const current = athlete.image;

	let source = current?.override ? current.file : null;
	if (!source) {
		const [entity] = await getEntities([athlete.id]);
		source = entity ? summarisePerson(entity).image : null;
	}
	if (!source) {
		missing.push(`${slug}: no Wikidata image`);
		continue;
	}

	const crop = current?.crop;
	const key = `${source}|${crop ? `${crop.x},${crop.y}${crop.zoom ? `,${crop.zoom}` : ''}` : 'auto'}`;
	const haveFiles = RENDITIONS.every((r) => existsSync(join(STATIC, slug, r.name)));
	// Same file and crop: keep the renditions (no binary churn), but still refresh the credits.
	const unchanged = current?.rendered === key && haveFiles;

	try {
		const info = await getImageInfo(source);
		if (!info) {
			missing.push(`${slug}: Commons has no file "${source}"`);
			continue;
		}
		if (!info.free) {
			missing.push(`${slug}: "${source}" is not freely licensed (${info.license})`);
			continue;
		}
		if (!unchanged) await render(await download(info.downloadUrl), slug, current?.crop);
		saveWithImage(path, raw, {
			file: source,
			...(current?.override && { override: true }),
			page: info.page,
			author: info.author,
			authorUrl: info.authorUrl,
			license: info.license,
			licenseUrl: info.licenseUrl,
			...(current?.crop && { crop: current.crop }),
			rendered: key
		});
		if (unchanged) {
			skipped++;
		} else {
			rendered++;
			console.log(`  ✓ ${slug} (${info.license}, ${info.author})`);
		}
	} catch (e) {
		missing.push(`${slug}: ${(e as Error).message}`);
	}
}

console.log(
	`enrich: ${rendered} rendered, ${skipped} unchanged, ${missing.length} without a photo` +
		(missing.length ? `\n${missing.map((m) => `  - ${m}`).join('\n')}` : '')
);
