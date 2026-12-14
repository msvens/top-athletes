/**
 * Encrypting secrets stored in the database (the Gmail sender's refresh token): AES-256-GCM, as in
 * msvens/janitor-agent. The key is derived from BETTER_AUTH_SECRET with HKDF and a purpose label,
 * so there is no second secret to manage, and the session secret itself is never used as a key.
 */
import { createCipheriv, createDecipheriv, hkdfSync, randomBytes } from 'node:crypto';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 12;

export function deriveKey(secret: string, purpose: string): Buffer {
	return Buffer.from(hkdfSync('sha256', secret, '', `top-athletes:${purpose}`, 32));
}

/** `iv:tag:ciphertext`, hex. */
export function encrypt(plaintext: string, key: Buffer): string {
	const iv = randomBytes(IV_LENGTH);
	const cipher = createCipheriv(ALGORITHM, key, iv);
	const ciphertext = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
	return [iv, cipher.getAuthTag(), ciphertext].map((b) => b.toString('hex')).join(':');
}

/** Throws if the value was tampered with or encrypted with another key. */
export function decrypt(encrypted: string, key: Buffer): string {
	const parts = encrypted.split(':');
	if (parts.length !== 3) throw new Error('Invalid encrypted value (expected iv:tag:ciphertext)');
	const [iv, tag, ciphertext] = parts.map((p) => Buffer.from(p, 'hex'));
	const decipher = createDecipheriv(ALGORITHM, key, iv);
	decipher.setAuthTag(tag);
	return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8');
}
