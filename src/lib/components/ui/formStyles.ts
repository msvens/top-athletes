/**
 * Shared classes for the few forms (sign-in, feedback, account, admin), written out in full
 * because Tailwind's scanner only sees literal strings.
 */
/** A field sized by its content or its own width class (the admin's compact rows). */
export const inlineInput =
	'rounded border border-neutral-300 bg-transparent px-2 py-1 text-sm text-neutral-900 placeholder-neutral-500 focus:border-neutral-900 focus:outline-none dark:border-neutral-700 dark:text-neutral-100 dark:placeholder-neutral-400 dark:focus:border-neutral-200';

/** A full-width form field. */
export const input =
	'block w-full rounded border border-neutral-300 bg-transparent px-3 py-2 text-sm text-neutral-900 placeholder-neutral-500 focus:border-neutral-900 focus:outline-none dark:border-neutral-700 dark:text-neutral-100 dark:placeholder-neutral-400 dark:focus:border-neutral-200';

export const button =
	'inline-flex items-center justify-center gap-2 rounded border border-neutral-300 px-3 py-1.5 text-sm hover:bg-neutral-100 disabled:opacity-40 disabled:hover:bg-transparent dark:border-neutral-700 dark:hover:bg-neutral-800';

export const primaryButton =
	'inline-flex items-center justify-center gap-2 rounded bg-neutral-900 px-3 py-1.5 text-sm text-white hover:bg-neutral-700 disabled:opacity-40 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-300';

export const dangerButton =
	'inline-flex items-center justify-center gap-2 rounded border border-red-600 px-3 py-1.5 text-sm text-red-700 hover:bg-red-50 disabled:opacity-40 dark:border-red-500 dark:text-red-400 dark:hover:bg-red-950';

export const errorText = 'text-sm text-red-700 dark:text-red-400';
