/**
 * What the strength line says depends on which display options are on and on the edge cases the
 * calculator flags (a topper poured to taste, a drink with no alcohol), so it gets a rendered
 * test. The numbers themselves are covered by strength.test.ts.
 */
import { describe, it, expect, beforeEach } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/svelte';
import { flushSync } from 'svelte';
import { CocktailMethod } from '$lib/enums/methods';
import { Ice } from '$lib/enums/ice';
import { Ingredients } from '$lib/data/all-ingredients';
import { displayPrefs } from '$lib/stores/displayPrefs';
import type { Cocktail } from '$lib/types/cocktails';
import CocktailStrength from './CocktailStrength.svelte';

function cocktail(overrides: Partial<Cocktail>): Cocktail {
	return {
		title: 'Test',
		slug: 'test',
		description: '',
		imagePath: '',
		thumbnailImagePath: '',
		...overrides
	};
}

// 2oz of 47% rum stirred with no dilution: 0.94oz alcohol in 2oz, 47% ABV, 1.6 shots
const neat = cocktail({
	method: CocktailMethod.Built,
	ice: Ice.None,
	ingredients: [{ amount: '2oz', ingredient: Ingredients.BaseSpirits.PROBITAS }]
});

function setPrefs(alcohol: boolean, volume: boolean) {
	displayPrefs.set('alcohol', alcohol);
	displayPrefs.set('volume', volume);
	flushSync();
}

beforeEach(() => setPrefs(false, false));

describe('CocktailStrength', () => {
	it('shows nothing until an option is on', () => {
		const { container } = render(CocktailStrength, { cocktail: neat, compact: true });
		expect(container.textContent?.trim()).toBe('');
	});

	it('shows ABV and shots for alcohol, and volume only when asked', () => {
		render(CocktailStrength, { cocktail: neat, compact: true });
		setPrefs(true, false);
		expect(screen.getByText('47% ABV')).toBeInTheDocument();
		expect(screen.getByText('1.6 shots')).toBeInTheDocument();
		expect(screen.queryByText(/oz/)).not.toBeInTheDocument();

		setPrefs(false, true);
		expect(screen.queryByText('47% ABV')).not.toBeInTheDocument();
		expect(screen.getByText('2 oz')).toBeInTheDocument();
	});

	it('reads as a ceiling when a topper is poured to taste', () => {
		const topped = cocktail({
			...neat,
			ingredients: [
				...neat.ingredients!,
				{ label: 'Soda water (to top)', ingredient: Ingredients.Mixers.SODA_WATER }
			]
		});
		render(CocktailStrength, { cocktail: topped });
		setPrefs(true, true);
		expect(screen.getByText('Up to 47% ABV')).toBeInTheDocument();
		expect(screen.getByText('2 oz + topper')).toBeInTheDocument();
		expect(screen.getByText(/Leaves out the soda water \(to top\)/)).toBeInTheDocument();
	});

	it('drops the estimate note for a set volume', () => {
		render(CocktailStrength, {
			cocktail: cocktail({ ...neat, method: CocktailMethod.Blended, volumeOz: 10 })
		});
		setPrefs(true, true);
		expect(screen.getByText('10 oz')).toBeInTheDocument();
		expect(screen.queryByText(/Estimated/)).not.toBeInTheDocument();
		expect(screen.queryByText(/melted ice/)).not.toBeInTheDocument();
	});

	it('calls a drink with no alcohol non-alcoholic rather than 0 shots', () => {
		const mocktail = cocktail({
			ingredients: [{ amount: '4oz', ingredient: Ingredients.Mixers.SODA_WATER }]
		});
		render(CocktailStrength, { cocktail: mocktail, compact: true });
		setPrefs(true, false);
		expect(screen.getByText('Non-alcoholic')).toBeInTheDocument();
		expect(screen.queryByText(/shot/)).not.toBeInTheDocument();
	});
});
