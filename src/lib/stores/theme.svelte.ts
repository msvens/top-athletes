/**
 * Light/dark theme, from mellow-ui: an explicit choice is stored in localStorage (`theme`);
 * without one, the OS preference applies and is followed while the page is open.
 *
 * A module singleton, so the pre-paint script in `app.html` and the app agree. The root layout
 * calls `theme.init()` on mount.
 */
import { createTheme } from '@msvens/mellow-ui';

export type { Theme } from '@msvens/mellow-ui';

export const theme = createTheme({ default: 'system' });
