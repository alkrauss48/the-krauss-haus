import { writable } from 'svelte/store';

/**
 * Whether the mobile nav panel is expanded. The nav owns it; floating page controls (like
 * scroll-to-top) read it to get out of the way of the panel's bottom items.
 */
export const mobileNavOpen = writable(false);
