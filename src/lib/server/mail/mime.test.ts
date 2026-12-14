import { describe, expect, it } from 'vitest';
import { buildMime, encodeHeader, toGmailRaw } from './mime';

const mail = {
	from: 'Top Athletes <sender@example.com>',
	to: 'someone@example.com',
	subject: 'Din inloggningskod / Your sign-in code',
	text: 'Koden är 123456.',
	html: '<p>Koden är <b>123456</b>.</p>'
};

describe('encodeHeader', () => {
	it('leaves plain ASCII alone', () => {
		expect(encodeHeader('Your sign-in code')).toBe('Your sign-in code');
	});

	it('encodes Swedish characters as an RFC 2047 word', () => {
		const encoded = encodeHeader('Inloggning på Top Athletes');
		expect(encoded).toMatch(/^=\?UTF-8\?B\?[A-Za-z0-9+/=]+\?=$/);
		const base64 = encoded.slice('=?UTF-8?B?'.length, -2);
		expect(Buffer.from(base64, 'base64').toString('utf8')).toBe('Inloggning på Top Athletes');
	});
});

describe('buildMime', () => {
	const mime = buildMime(mail, 'BOUNDARY');

	it('uses CRLF line endings only', () => {
		expect(mime.replace(/\r\n/g, '')).not.toMatch(/[\r\n]/);
	});

	it('has the headers, both parts and the closing boundary', () => {
		const [head] = mime.split('\r\n\r\n');
		expect(head.split('\r\n')).toEqual([
			'From: Top Athletes <sender@example.com>',
			'To: someone@example.com',
			'Subject: Din inloggningskod / Your sign-in code',
			'MIME-Version: 1.0',
			'Content-Type: multipart/alternative; boundary="BOUNDARY"'
		]);
		expect(mime).toContain('Content-Type: text/plain; charset="UTF-8"');
		expect(mime).toContain('Content-Type: text/html; charset="UTF-8"');
		expect(mime.trimEnd().endsWith('--BOUNDARY--')).toBe(true);
	});

	it('keeps å/ä/ö in the body intact', () => {
		const textPart = mime.split('--BOUNDARY')[1].split('\r\n\r\n')[1];
		expect(Buffer.from(textPart.replace(/\r\n/g, ''), 'base64').toString('utf8')).toBe(
			'Koden är 123456.'
		);
	});

	it('round-trips through the base64url form Gmail takes', () => {
		expect(Buffer.from(toGmailRaw(mime), 'base64url').toString('utf8')).toBe(mime);
	});
});
