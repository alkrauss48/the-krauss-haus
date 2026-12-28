import type { IngredientType } from '$lib/enums/ingredientType';
import type { Recipe } from './recipes';

export interface IngredientCategory {
	label: string;
	type: IngredientType;
	color: string;
	subcategories: IngredientSubcategory[];
}

export interface IngredientSubcategory {
	label: string;
	ingredients: Ingredient[];
}

export interface Ingredient {
	title: string;
	slug: string;
	group?: string;
	recipe?: Recipe;
	costPerOz?: number;
	/**
	 * Alcohol by volume, as a percentage (`40` is 40%, not `0.4`). Unset means unknown, except in a
	 * non-alcoholic category, where it means none. House-made ingredients take the figure their
	 * recipe gives.
	 */
	abv?: number;
	/** Fizzy (soda, beer, sparkling wine): added at service, never batched or frozen. */
	carbonated?: boolean;
	/**
	 * Left off the ingredients page and the cocktail ingredient filter (water, ice). Site display
	 * only, so the data export doesn't carry it.
	 */
	hidden?: boolean;
}

export interface IngredientItem {
	amount?: string;
	label?: string;
	ingredient: Ingredient;
}
