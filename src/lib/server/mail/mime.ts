/**
 * A plain RFC 5322 message with a text and an HTML part, as the Gmail API's `raw` field wants it.
 * CRLF line endings throughout, and non-ASCII header values (Swedish subjects) encoded per
 * RFC 2047, which a hand-written header easily gets wrong.
 */
export interface Mail {
	from: string;
	to: string;
	subject: string;
	text: string;
	html: string;
}

const CRLF = '\r\n';

/** A header value as-is when it is plain ASCII, else as an RFC 2047 encoded word (UTF-8, base64). */
export function encodeHeader(value: string): string {
	if (/^[\x20-\x7e]*$/.test(value)) return value;
	return `=?UTF-8?B?${Buffer.from(value, 'utf8').toString('base64')}?=`;
}

/** Base64 body, wrapped at 76 characters as MIME requires. */
function base64Body(content: string): string {
	return (
		Buffer.from(content, 'utf8')
			.toString('base64')
			.match(/.{1,76}/g)
			?.join(CRLF) ?? ''
	);
}

export function buildMime(mail: Mail, boundary = `b_${crypto.randomUUID()}`): string {
	const part = (type: string, content: string) =>
		[
			`--${boundary}`,
			`Content-Type: ${type}; charset="UTF-8"`,
			'Content-Transfer-Encoding: base64',
			'',
			base64Body(content)
		].join(CRLF);
	return [
		`From: ${mail.from}`,
		`To: ${mail.to}`,
		`Subject: ${encodeHeader(mail.subject)}`,
		'MIME-Version: 1.0',
		`Content-Type: multipart/alternative; boundary="${boundary}"`,
		'',
		part('text/plain', mail.text),
		part('text/html', mail.html),
		`--${boundary}--`,
		''
	].join(CRLF);
}

/** The Gmail API takes the message base64url-encoded. */
export function toGmailRaw(mime: string): string {
	return Buffer.from(mime, 'utf8').toString('base64url');
}
