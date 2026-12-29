import { describe, it, expect } from 'vitest';
import { CocktailMethod } from '$lib/enums/methods';
import { Ice } from '$lib/enums/ice';
import { Ingredients } from '$lib/data/all-ingredients';
import { allCocktails } from '$lib/data/all-cocktails';
import type { Cocktail } from '$lib/types/cocktails';
import type { Ingredient } from '$lib/types/ingredients';
import {
	dilutionShare,
	formatAbv,
	formatShots,
	formatVolume,
	getCocktailStrength,
	getPathShots,
	ingredientAbv
} from './strength';
import { DEFAULT_DILUTION, SHAKEN_DILUTION } from './batch';

// Every real bitters has an ABV, so the unknown case needs one with it taken off
const UNKNOWN_ABV_BITTERS: Ingredient = { ...Ingredients.Bitters.ORANGE, abv: undefined };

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

// 2oz of 47% rum: 0.94oz of alcohol in 3.25oz of mix
const daiquiri = cocktail({
	method: CocktailMethod.Shaken,
	ice: Ice.None,
	ingredients: [
		{ amount: '2oz', ingredient: Ingredients.BaseSpirits.PROBITAS },
		{ amount: '.75oz', ingredient: Ingredients.Citrus.LIME },
		{ amount: '.5oz', ingredient: Ingredients.Syrups.RICH_SIMPLE_SYRUP },
		{ label: 'Garnish: Lime wedge', ingredient: Ingredients.Citrus.LIME_GARNISH }
	]
});

// 3oz prosecco (11%) + 2oz Aperol (11%) + 1oz soda: the fizz is never diluted
const spritz = cocktail({
	method: CocktailMethod.Built,
	ice: Ice.SmallCubes,
	ingredients: [
		{ amount: '3oz', ingredient: Ingredients.BeerAndWine.PROSECCO },
		{ amount: '2oz', ingredient: Ingredients.Liqueurs.APEROL },
		{ amount: '1oz', ingredient: Ingredients.Mixers.SODA_WATER }
	]
});

describe('getCocktailStrength', () => {
	it('counts pure alcohol as shots of 1.5oz at 40%', () => {
		const strength = getCocktailStrength(daiquiri);
		expect(strength.alcoholOz).toBeCloseTo(0.94);
		expect(strength.shots).toBeCloseTo(0.94 / 0.6);
	});

	it('dilutes the mix by the method and works out ABV from the diluted volume', () => {
		const strength = getCocktailStrength(daiquiri);
		const dilution = SHAKEN_DILUTION;
		expect(strength.mixOz).toBeCloseTo(3.25);
		expect(strength.waterOz).toBeCloseTo(3.25 * dilution);
		expect(strength.volumeOz).toBeCloseTo(3.25 * (1 + dilution));
		expect(strength.abv).toBeCloseTo((0.94 / (3.25 * (1 + dilution))) * 100);
	});

	it('leaves garnishes out of the volume', () => {
		const withoutGarnish = cocktail({
			...daiquiri,
			ingredients: daiquiri.ingredients!.slice(0, 3)
		});
		expect(getCocktailStrength(daiquiri).volumeOz).toBeCloseTo(
			getCocktailStrength(withoutGarnish).volumeOz
		);
	});

	it('keeps carbonated ingredients out of the dilution but counts their volume and alcohol', () => {
		const strength = getCocktailStrength(spritz);
		const dilution = DEFAULT_DILUTION;
		expect(strength.mixOz).toBeCloseTo(2);
		expect(strength.topperOz).toBeCloseTo(4);
		expect(strength.waterOz).toBeCloseTo(2 * dilution);
		expect(strength.volumeOz).toBeCloseTo(6 + 2 * dilution);
		expect(strength.alcoholOz).toBeCloseTo(5 * 0.11);
	});

	it('divides a multi-serving recipe across its servings, without changing its ABV', () => {
		const punch = cocktail({ ...daiquiri, servings: 4 });
		const one = getCocktailStrength(daiquiri);
		const quarter = getCocktailStrength(punch);
		expect(quarter.shots).toBeCloseTo(one.shots / 4);
		expect(quarter.volumeOz).toBeCloseTo(one.volumeOz / 4);
		expect(quarter.abv).toBeCloseTo(one.abv!);
	});

	it('reads mL amounts exactly', () => {
		const wine = cocktail({
			ingredients: [{ amount: '750ml', ingredient: Ingredients.BeerAndWine.TEMPRANILLO }]
		});
		expect(getCocktailStrength(wine).volumeOz).toBeCloseTo(750 / 29.575);
		expect(getCocktailStrength(wine).abv).toBeCloseTo(13.5);
	});

	it('names an unknown-ABV ingredient only when there is enough of it to matter', () => {
		const dashed = cocktail({
			ingredients: [
				{ amount: '2oz', ingredient: Ingredients.BaseSpirits.PROBITAS },
				{ amount: '2 dashes', ingredient: UNKNOWN_ABV_BITTERS }
			]
		});
		expect(getCocktailStrength(dashed).unknownAbv).toEqual([]);

		const poured = cocktail({
			ingredients: [{ amount: '.5oz', ingredient: UNKNOWN_ABV_BITTERS }]
		});
		expect(getCocktailStrength(poured).unknownAbv).toHaveLength(1);
	});

	it('counts a free-text water line as volume with no alcohol', () => {
		const toddy = cocktail({
			method: CocktailMethod.Built,
			ice: Ice.Hot,
			ingredients: [
				{ amount: '2oz', ingredient: Ingredients.BaseSpirits.PROBITAS },
				'5oz Hot water',
				'2 whole star anise pods'
			]
		});
		const strength = getCocktailStrength(toddy);
		expect(strength.volumeOz).toBeCloseTo(7);
		expect(strength.abv).toBeCloseTo((0.94 / 7) * 100);
		expect(getCocktailStrength(cocktail({ ingredients: ['4 cups water'] })).volumeOz).toBe(32);
	});

	it('flags a topper with no amount instead of guessing its volume', () => {
		const mojito = cocktail({
			method: CocktailMethod.Built,
			ice: Ice.SmallCubes,
			ingredients: [
				{ amount: '2oz', ingredient: Ingredients.BaseSpirits.PROBITAS },
				{ label: 'Soda water (to top)', ingredient: Ingredients.Mixers.SODA_WATER }
			]
		});
		const strength = getCocktailStrength(mojito);
		expect(strength.unmeasuredToppers).toEqual(['Soda water (to top)']);
		expect(strength.topperOz).toBe(0);
	});

	it('takes a set volume in place of the dilution estimate', () => {
		const blended = cocktail({ ...daiquiri, method: CocktailMethod.Blended, volumeOz: 8 });
		const strength = getCocktailStrength(blended);
		expect(strength.volumeSet).toBe(true);
		expect(strength.volumeOz).toBe(8);
		expect(strength.alcoholOz).toBeCloseTo(0.94);
		expect(strength.abv).toBeCloseTo((0.94 / 8) * 100);
		expect(strength.waterOz).toBeCloseTo(8 - 3.25);
		expect(strength.dilution).toBeCloseTo((8 - 3.25) / 3.25);
		expect(getCocktailStrength(daiquiri).volumeSet).toBe(false);
	});

	it('reads a set volume per serving', () => {
		const punch = cocktail({ ...daiquiri, servings: 4, volumeOz: 2 });
		const strength = getCocktailStrength(punch);
		expect(strength.volumeOz).toBe(2);
		expect(strength.abv).toBeCloseTo((0.94 / 8) * 100);
	});

	it('counts a topper poured to taste as inside a set volume', () => {
		const highball = cocktail({
			method: CocktailMethod.Built,
			ice: Ice.SmallCubes,
			volumeOz: 10,
			ingredients: [
				{ amount: '2oz', ingredient: Ingredients.BaseSpirits.PROBITAS },
				{ label: 'Soda water (to top)', ingredient: Ingredients.Mixers.SODA_WATER }
			]
		});
		const strength = getCocktailStrength(highball);
		expect(strength.unmeasuredToppers).toEqual([]);
		expect(strength.abv).toBeCloseTo((0.94 / 10) * 100);
	});

	it('has no ABV when nothing measurable goes in', () => {
		expect(getCocktailStrength(cocktail({ ingredients: ['A splash of something'] })).abv).toBe(
			null
		);
	});

	it('gives every cocktail on the menu a sane strength', () => {
		for (const drink of allCocktails) {
			const { abv, volumeOz, shots } = getCocktailStrength(drink);
			if (abv === null) continue;
			expect(abv, drink.slug).toBeGreaterThanOrEqual(0);
			expect(abv, drink.slug).toBeLessThan(50);
			expect(volumeOz, drink.slug).toBeLessThan(32);
			expect(shots, drink.slug).toBeLessThan(5);
		}
	});
});

describe('dilutionShare', () => {
	it('dilutes a shaken or stirred drink even when it is served up', () => {
		expect(dilutionShare(cocktail({ method: CocktailMethod.Stirred, ice: Ice.None }))).toBe(
			DEFAULT_DILUTION
		);
	});

	it('estimates melted ice at 25% for shaken and blended drinks, 20% for the rest', () => {
		for (const method of [
			CocktailMethod.Shaken,
			CocktailMethod.FlashBlended,
			CocktailMethod.Blended
		]) {
			expect(dilutionShare(cocktail({ method, ice: Ice.Crushed })), method).toBe(0.25);
		}
		for (const method of [
			CocktailMethod.Stirred,
			CocktailMethod.Built,
			CocktailMethod.Swizzled,
			CocktailMethod.Batched
		]) {
			expect(dilutionShare(cocktail({ method, ice: Ice.Crushed })), method).toBe(0.2);
		}
	});

	it('leaves a built drink with no ice undiluted', () => {
		expect(dilutionShare(cocktail({ method: CocktailMethod.Built, ice: Ice.None }))).toBe(0);
		expect(dilutionShare(cocktail({ method: CocktailMethod.Built }))).toBe(0);
	});

	it('never dilutes a hot drink', () => {
		expect(dilutionShare(cocktail({ method: CocktailMethod.Batched, ice: Ice.Hot }))).toBe(0);
	});

	it('does not guess for a drink with no method', () => {
		expect(dilutionShare(cocktail({ ice: Ice.LargeCube }))).toBe(0);
	});
});

describe('ingredientAbv', () => {
	it('reads an unset ABV as none outside the alcoholic categories and unknown inside them', () => {
		expect(ingredientAbv(Ingredients.Citrus.LIME)).toBe(0);
		expect(ingredientAbv(UNKNOWN_ABV_BITTERS)).toBe(null);
		expect(ingredientAbv(Ingredients.BaseSpirits.PROBITAS)).toBe(47);
	});
});

describe('formatting', () => {
	it('formats ABV, shots and volume', () => {
		expect(formatAbv(14.6)).toBe('15% ABV');
		expect(formatAbv(0.4)).toBe('<1% ABV');
		expect(formatAbv(0)).toBe('0% ABV');
		expect(formatShots(1.25)).toBe('1.3 shots');
		expect(formatShots(1.02)).toBe('1 shot');
		expect(formatVolume(5.25)).toBe('5.3 oz');
	});
});

describe('getPathShots', () => {
	it('adds up one serving of every drink on the path', () => {
		const path = {
			title: '',
			subtitle: '',
			slug: '',
			imagePath: '',
			description: '',
			cocktails: [daiquiri, spritz]
		};
		expect(getPathShots(path)).toBeCloseTo(
			getCocktailStrength(daiquiri).shots + getCocktailStrength(spritz).shots
		);
	});
});
