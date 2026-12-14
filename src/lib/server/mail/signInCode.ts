/**
 * The sign-in code email. Bilingual, Swedish first: the visitor's language lives in their browser,
 * so the server doesn't know it.
 */
import type { Message } from './sender';

export function signInCodeMessage(to: string, code: string, minutes: number): Message {
	const escaped = code.replace(/[^0-9]/g, '');
	return {
		to,
		subject: 'Din inloggningskod / Your sign-in code – Top Athletes',
		text: [
			`Din kod till Top Athletes: ${escaped}`,
			`Den gäller i ${minutes} minuter. Har du inte bett om den kan du strunta i det här mejlet.`,
			'',
			`Your Top Athletes code: ${escaped}`,
			`It is valid for ${minutes} minutes. If you didn't ask for it, you can ignore this email.`
		].join('\n'),
		html: [
			`<p>Din kod till Top Athletes: <b style="font-size:1.4em;letter-spacing:0.1em">${escaped}</b></p>`,
			`<p>Den gäller i ${minutes} minuter. Har du inte bett om den kan du strunta i det här mejlet.</p>`,
			'<hr>',
			`<p>Your Top Athletes code: <b style="font-size:1.4em;letter-spacing:0.1em">${escaped}</b></p>`,
			`<p>It is valid for ${minutes} minutes. If you didn't ask for it, you can ignore this email.</p>`
		].join('\n')
	};
}
