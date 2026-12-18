import { allIngredientCategories } from '$lib/data/all-ingredients';
import { Ice } from '$lib/enums/ice';
import { IngredientType } from '$lib/enums/ingredientType';
import { CocktailMethod } from '$lib/enums/methods';
import type { Cocktail } from '$lib/types/cocktails';
import type { CocktailPath } from '$lib/types/cocktail-path';
import type { Ingredient } from '$lib/types/ingredients';
import { dilutionFor, parseMl } from '$lib/utils/batch';
import { parseAmountToOz } from '$lib/utils/cost';
import { getIngredientDisplayName } from '$lib/utils/ingredients';
import { isGarnish } from '$lib/utils/ingredient-keys';
import { ML_PER_FL_OZ } from '$lib/utils/spirit-dilution';

/** One "shot": 1.5oz of 40% liquor, i.e. 0.6oz of pure alcohol. */
export const SHOT_OZ = 1.5;
export const SHOT_ABV = 40;
export const PURE_ALCOHOL_PER_SHOT_OZ = SHOT_OZ * (SHOT_ABV / 100);

/**
 * An ingredient with no known ABV is left out of the alcohol total. Below this much of it per
 * drink (a few dashes of bitters) that changes nothing worth mentioning.
 */
const NEGLIGIBLE_OZ = 0.1;

/**
 * Melted ice, as a share of the still (non-carbonated) mix: the same figure the batch calculator
 * uses for a freezer batch. Built and batched drinks are only diluted by the ice they're served
 * over, so a drink with none (or served hot) gets no water. Shaken and stirred drinks meet ice in
 * the tin either way.
 */
export function dilutionShare(cocktail: Cocktail): number {
	if (!cocktail.method || cocktail.ice === Ice.Hot) return 0;
	const servedOverIce = cocktail.ice !== undefined && cocktail.ice !== Ice.None;
	const iceInGlassOnly =
		cocktail.method === CocktailMethod.Built || cocktail.method === CocktailMethod.Batched;
	if (iceInGlassOnly && !servedOverIce) return 0;
	return dilutionFor(cocktail);
}

const alcoholicSlugs = new Set(
	allIngredientCategories
		.filter((category) => category.type === IngredientType.Alcoholic)
		.flatMap((category) => category.subcategories.flatMap((sub) => sub.ingredients))
		.map((ingredient) => ingredient.slug)
);

/**
 * An ingredient's ABV as a percentage. Unset means none in a non-alcoholic category and unknown
 * (null) in an alcoholic one — the same rule the data export applies.
 */
export function ingredientAbv(ingredient: Ingredient): number | null {
	if (ingredient.abv !== undefined) return ingredient.abv;
	return alcoholicSlugs.has(ingredient.slug) ? null : 0;
}

/** A spec amount in fl oz, keeping mL amounts (`750ml`) exact rather than rounding at 30. */
function amountToOz(amount: string): number {
	const ml = parseMl(amount);
	if (ml !== null) return ml / ML_PER_FL_OZ;
	const cups = amount.match(/^\s*([\d.]+)\s*(?:c|cups?)\b/i);
	if (cups) return parseFloat(cups[1]) * 8;
	return parseAmountToOz(amount);
}

/**
 * A free-text water line (`'5oz Hot water'`, `'4 cups water'`) adds volume but no alcohol, so it's
 * worth measuring. Returns its volume in fl oz, or 0 for any other line.
 */
function freeTextWaterOz(line: string): number {
	return /\bwater\b/i.test(line) ? amountToOz(line) : 0;
}

export interface CocktailStrength {
	/** Pure alcohol in one serving, in fl oz. */
	alcoholOz: number;
	/** Servings' worth of 1.5oz, 40% shots. */
	shots: number;
	/** Finished ABV, as a percentage, after dilution. Null when nothing measurable goes in. */
	abv: number | null;
	/** What ends up in the glass for one serving: the diluted mix plus any carbonated topper. */
	volumeOz: number;
	/** The still ingredients before they meet ice. */
	mixOz: number;
	/** Melted ice, as a share of the still mix. */
	dilution: number;
	/**
	 * Melted ice in one serving. With a set volume, everything that volume holds beyond the
	 * measured pours: mostly ice, but also any fruit blended in.
	 */
	waterOz: number;
	/** Carbonated ingredients: added at service, so outside the dilution. */
	topperOz: number;
	/** Ingredients with an unknown ABV, in more than a negligible amount, so left out of the total. */
	unknownAbv: string[];
	/**
	 * Carbonated toppers with no amount ("Soda water (to top)"): left out of the volume, so the
	 * volume is a floor and the ABV a ceiling.
	 */
	unmeasuredToppers: string[];
	/** The volume is the cocktail's own `volumeOz`, not an estimate. */
	volumeSet: boolean;
}

/**
 * How strong, and how big, one serving of a cocktail's main spec is once it's mixed. Garnishes
 * and amounts that aren't a liquid measure (leaves, a whole orange) are left out; a recipe that
 * yields several servings is divided across them. A cocktail with its own `volumeOz` takes that
 * as the finished volume, in place of the dilution estimate, toppers included.
 */
export function getCocktailStrength(cocktail: Cocktail): CocktailStrength {
	let alcoholOz = 0;
	let mixOz = 0;
	let topperOz = 0;
	const unknownAbv: string[] = [];
	const unmeasuredToppers: string[] = [];

	for (const item of cocktail.ingredients ?? []) {
		if (typeof item === 'string') {
			mixOz += freeTextWaterOz(item);
			continue;
		}
		if (!item.ingredient || isGarnish(item)) continue;
		const oz = amountToOz(item.amount ?? '');
		if (oz <= 0) {
			if (item.ingredient.carbonated) {
				unmeasuredToppers.push(item.label ?? getIngredientDisplayName(item));
			}
			continue;
		}

		if (item.ingredient.carbonated) {
			topperOz += oz;
		} else {
			mixOz += oz;
		}

		const abv = ingredientAbv(item.ingredient);
		if (abv === null) {
			if (oz > NEGLIGIBLE_OZ) unknownAbv.push(item.label ?? getIngredientDisplayName(item));
		} else {
			alcoholOz += oz * (abv / 100);
		}
	}

	const servings = cocktail.servings ?? 1;
	const volumeSet = cocktail.volumeOz !== undefined;
	let waterOz: number;
	let totalOz: number;
	if (volumeSet) {
		totalOz = cocktail.volumeOz! * servings;
		waterOz = Math.max(0, totalOz - mixOz - topperOz);
	} else {
		waterOz = mixOz * dilutionShare(cocktail);
		totalOz = mixOz + waterOz + topperOz;
	}

	return {
		alcoholOz: alcoholOz / servings,
		shots: alcoholOz / servings / PURE_ALCOHOL_PER_SHOT_OZ,
		abv: totalOz > 0 ? (alcoholOz / totalOz) * 100 : null,
		volumeOz: totalOz / servings,
		mixOz: mixOz / servings,
		dilution: mixOz > 0 ? waterOz / mixOz : 0,
		waterOz: waterOz / servings,
		topperOz: topperOz / servings,
		unknownAbv,
		// A set volume is the whole glass, so a topper poured to taste is already in it.
		unmeasuredToppers: volumeSet ? [] : unmeasuredToppers,
		volumeSet
	};
}

/** Shots across one serving of every drink on a path. */
export function getPathShots(path: CocktailPath): number {
	return path.cocktails.reduce((sum, cocktail) => sum + getCocktailStrength(cocktail).shots, 0);
}

/** `14.6` → `15%`; a trace of alcohol reads `<1%` rather than rounding to none. */
export function formatPercent(abv: number): string {
	if (abv > 0 && abv < 1) return '<1%';
	return `${Math.round(abv)}%`;
}

/** `14.6` → `15% ABV`; a trace of alcohol reads `<1% ABV` rather than rounding to none. */
export function formatAbv(abv: number): string {
	return `${formatPercent(abv)} ABV`;
}

/** `1.25` → `1.3`. */
export function roundShots(shots: number): number {
	return Math.round(shots * 10) / 10;
}

/** `1.25` → `1.3 shots`; exactly one reads `1 shot`. */
export function formatShots(shots: number): string {
	const rounded = roundShots(shots);
	return `${rounded} ${rounded === 1 ? 'shot' : 'shots'}`;
}

/** `5.25` → `5.3 oz`. */
export function formatVolume(oz: number): string {
	return `${Math.round(oz * 10) / 10} oz`;
}
