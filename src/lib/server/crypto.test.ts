import { describe, expect, it } from 'vitest';
import { decrypt, deriveKey, encrypt } from './crypto';

const key = deriveKey('a-session-secret-of-at-least-32-characters', 'gmail-sender');

describe('encrypt/decrypt', () => {
	it('round-trips, with a fresh IV every time', () => {
		const a = encrypt('1//refresh-token', key);
		expect(decrypt(a, key)).toBe('1//refresh-token');
		expect(encrypt('1//refresh-token', key)).not.toBe(a);
	});

	it('refuses a value encrypted for another purpose or secret', () => {
		const other = deriveKey('a-session-secret-of-at-least-32-characters', 'other');
		expect(() => decrypt(encrypt('x', key), other)).toThrow();
	});

	it('refuses a tampered value', () => {
		const [iv, tag, ct] = encrypt('secret', key).split(':');
		const flipped = (ct[0] === '0' ? '1' : '0') + ct.slice(1);
		expect(() => decrypt([iv, tag, flipped].join(':'), key)).toThrow();
	});
});
