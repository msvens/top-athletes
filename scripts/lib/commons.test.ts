import { describe, expect, it } from 'vitest';
import { dedupeRepeat, firstHref, focalRegion, parseImageInfo, stripHtml } from './commons';

const response = (extmetadata: Record<string, { value: string }>) => ({
	query: {
		pages: {
			'1': {
				imageinfo: [
					{
						url: 'https://upload.wikimedia.org/a/ab/X.jpg?utm_source=x',
						thumburl: 'https://upload.wikimedia.org/thumb/a/ab/X.jpg/1280px-X.jpg?utm_source=x',
						descriptionurl: 'https://commons.wikimedia.org/wiki/File:X.jpg',
						extmetadata
					}
				]
			}
		}
	}
});

describe('parseImageInfo', () => {
	it('extracts a CC BY-SA image with a linked author', () => {
		const info = parseImageInfo(
			'X.jpg',
			response({
				Artist: { value: '<a href="//commons.wikimedia.org/wiki/User:Jane">Jane Doe</a>' },
				LicenseShortName: { value: 'CC BY-SA 4.0' },
				LicenseUrl: { value: 'https://creativecommons.org/licenses/by-sa/4.0' }
			})
		);
		expect(info).toEqual({
			file: 'X.jpg',
			downloadUrl: 'https://upload.wikimedia.org/thumb/a/ab/X.jpg/1280px-X.jpg',
			page: 'https://commons.wikimedia.org/wiki/File:X.jpg',
			author: 'Jane Doe',
			authorUrl: 'https://commons.wikimedia.org/wiki/User:Jane',
			license: 'CC BY-SA 4.0',
			licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
			free: true
		});
	});

	it('accepts public domain without a licence URL', () => {
		const info = parseImageInfo(
			'X.jpg',
			response({
				Artist: { value: 'Unknown (Comitetul Olimpic)' },
				LicenseShortName: { value: 'Public domain' },
				Copyrighted: { value: 'False' }
			})
		);
		expect(info).toMatchObject({
			license: 'Public domain',
			licenseUrl: null,
			free: true,
			authorUrl: null
		});
	});

	it('accepts the other free licences Commons uses', () => {
		for (const license of [
			'No restrictions',
			'OGL v1.0',
			'Copyrighted free use',
			'Attribution',
			'GODL-India'
		]) {
			expect(
				parseImageInfo('X.jpg', response({ LicenseShortName: { value: license } }))?.free
			).toBe(true);
		}
	});

	it('rejects non-free and unknown licences', () => {
		expect(
			parseImageInfo(
				'X.jpg',
				response({ LicenseShortName: { value: 'Fair use' }, NonFree: { value: 'true' } })
			)?.free
		).toBe(false);
		expect(parseImageInfo('X.jpg', response({}))?.free).toBe(false);
		// Only the exact short names: a non-commercial or no-derivatives variant is not free.
		for (const license of ['Attribution-NonCommercial', 'CC BY-NC 2.0', 'All rights reserved'])
			expect(
				parseImageInfo('X.jpg', response({ LicenseShortName: { value: license } }))?.free
			).toBe(false);
	});

	it('returns null for a missing file', () => {
		expect(parseImageInfo('X.jpg', { query: { pages: { '-1': { missing: '' } } } })).toBeNull();
	});
});

describe('stripHtml / firstHref', () => {
	it('turns metadata HTML into text and an absolute link', () => {
		const html = '<span><a href="/wiki/User:A">A &amp; B</a>&nbsp; (photo)</span>';
		expect(stripHtml(html)).toBe('A & B (photo)');
		expect(firstHref(html)).toBe('https://commons.wikimedia.org/wiki/User:A');
		expect(firstHref('no link')).toBeNull();
	});
});

describe('focalRegion', () => {
	it('zooms in on the focal point', () => {
		// The largest 4:5 region of a 1000×1000 image is 800×1000; zoom 4 makes it 200×250.
		expect(focalRegion(1000, 1000, { x: 0.3, y: 0.2, zoom: 4 }, 0.8)).toEqual({
			left: 200,
			top: 75,
			width: 200,
			height: 250
		});
	});

	it('takes the largest square around the focus, clamped to the image', () => {
		expect(focalRegion(1000, 600, { x: 0.5, y: 0.3 }, 1)).toEqual({
			left: 200,
			top: 0,
			width: 600,
			height: 600
		});
		expect(focalRegion(1000, 600, { x: 0.95, y: 0.5 }, 1)).toEqual({
			left: 400,
			top: 0,
			width: 600,
			height: 600
		});
	});

	it('handles portrait crops of tall images', () => {
		expect(focalRegion(600, 1200, { x: 0.5, y: 0.2 }, 4 / 5)).toEqual({
			left: 0,
			top: 0,
			width: 600,
			height: 750
		});
		expect(focalRegion(600, 1200, { x: 0.5, y: 0.6 }, 4 / 5)).toEqual({
			left: 0,
			top: 345,
			width: 600,
			height: 750
		});
	});
});

describe('dedupeRepeat', () => {
	it('collapses a name Commons repeats', () => {
		expect(dedupeRepeat('Unknown author Unknown author')).toBe('Unknown author');
		expect(dedupeRepeat('Unknown author Unknown author (Suomen Urheilumuseo)')).toBe(
			'Unknown author (Suomen Urheilumuseo)'
		);
		expect(dedupeRepeat('Jane Doe')).toBe('Jane Doe');
	});
});
