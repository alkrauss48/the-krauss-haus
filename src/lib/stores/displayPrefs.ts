import { derived, writable } from 'svelte/store';
import { browser } from '$app/environment';

/** The extra numbers a guest can choose to see on the drinks. */
export type DisplayPref = 'cost' | 'volume' | 'alcohol';
export type DisplayPrefs = Record<DisplayPref, boolean>;

/** The switches guests see for each preference, in the order they're shown. */
export const DISPLAY_PREF_OPTIONS: { pref: DisplayPref; label: string; hint: string }[] = [
	{ pref: 'alcohol', label: 'Alcohol content', hint: 'ABV and shots in each drink' },
	{ pref: 'volume', label: 'Drink volume', hint: 'How much ends up in the glass' },
	{ pref: 'cost', label: 'Cost', hint: 'What each drink costs us to make' }
];

export const STORAGE_KEY = 'tkh-display-prefs';
/** Where the old hidden cost toggle kept its state; carried over once, then dropped. */
export const LEGACY_COST_KEY = 'tkh-show-costs';

const DEFAULTS: DisplayPrefs = { cost: false, volume: false, alcohol: false };

function load(): DisplayPrefs {
	if (!browser) return { ...DEFAULTS };

	const stored = localStorage.getItem(STORAGE_KEY);
	if (stored) {
		try {
			const parsed = JSON.parse(stored);
			return {
				cost: parsed?.cost === true,
				volume: parsed?.volume === true,
				alcohol: parsed?.alcohol === true
			};
		} catch {
			// A value we can't read is a value we never wrote: start over.
		}
	}

	return { ...DEFAULTS, cost: localStorage.getItem(LEGACY_COST_KEY) === 'true' };
}

function createDisplayPrefs() {
	const { subscribe, update } = writable<DisplayPrefs>(load());

	function set(pref: DisplayPref, value: boolean) {
		update((current) => {
			const next = { ...current, [pref]: value };
			if (browser) {
				localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
				localStorage.removeItem(LEGACY_COST_KEY);
			}
			return next;
		});
	}

	return { subscribe, set };
}

export const displayPrefs = createDisplayPrefs();

export const showCost = derived(displayPrefs, (prefs) => prefs.cost);
export const showVolume = derived(displayPrefs, (prefs) => prefs.volume);
export const showAlcohol = derived(displayPrefs, (prefs) => prefs.alcohol);
/** True when any extra number is switched on; the nav marks its way back to the switches. */
export const anyDisplayPrefOn = derived(displayPrefs, (prefs) =>
	DISPLAY_PREF_OPTIONS.some(({ pref }) => prefs[pref])
);
