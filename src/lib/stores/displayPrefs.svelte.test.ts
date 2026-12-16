/**
 * The display options have to survive a reload, and a guest who had costs switched on with the
 * old hidden toggle should keep seeing them, so the localStorage round-trip is pinned down here.
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { get } from 'svelte/store';

const STORAGE_KEY = 'tkh-display-prefs';
const LEGACY_COST_KEY = 'tkh-show-costs';

async function freshStore() {
	vi.resetModules();
	return import('./displayPrefs');
}

beforeEach(() => {
	localStorage.clear();
});

describe('displayPrefs', () => {
	it('starts with everything hidden when nothing is stored', async () => {
		const { displayPrefs } = await freshStore();
		expect(get(displayPrefs)).toEqual({ cost: false, volume: false, alcohol: false });
	});

	it('sets one option, persists it and leaves the others alone', async () => {
		const { displayPrefs, showAlcohol, showCost } = await freshStore();

		displayPrefs.set('alcohol', true);
		expect(get(showAlcohol)).toBe(true);
		expect(get(showCost)).toBe(false);
		expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toEqual({
			cost: false,
			volume: false,
			alcohol: true
		});

		displayPrefs.set('alcohol', false);
		expect(get(showAlcohol)).toBe(false);
	});

	it('restores saved options', async () => {
		localStorage.setItem(STORAGE_KEY, JSON.stringify({ cost: true, volume: true }));
		const { displayPrefs } = await freshStore();
		expect(get(displayPrefs)).toEqual({ cost: true, volume: true, alcohol: false });
	});

	it('only accepts true, and survives a value it cannot parse', async () => {
		localStorage.setItem(STORAGE_KEY, JSON.stringify({ cost: 'true', volume: 1 }));
		expect(get((await freshStore()).displayPrefs).cost).toBe(false);

		localStorage.setItem(STORAGE_KEY, '{not json');
		expect(get((await freshStore()).displayPrefs)).toEqual({
			cost: false,
			volume: false,
			alcohol: false
		});
	});

	it('carries over costs switched on with the old hidden toggle, then drops the old key', async () => {
		localStorage.setItem(LEGACY_COST_KEY, 'true');
		const { displayPrefs, showCost } = await freshStore();
		expect(get(showCost)).toBe(true);

		displayPrefs.set('volume', true);
		expect(localStorage.getItem(LEGACY_COST_KEY)).toBeNull();
		expect(get(showCost)).toBe(true);
	});

	it('prefers the new key over the old one', async () => {
		localStorage.setItem(LEGACY_COST_KEY, 'true');
		localStorage.setItem(STORAGE_KEY, JSON.stringify({ cost: false }));
		expect(get((await freshStore()).showCost)).toBe(false);
	});
});
