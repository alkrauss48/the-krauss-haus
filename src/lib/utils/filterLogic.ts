import type { Tag } from '$lib/types/tags';
import type { Ingredient } from '$lib/types/ingredients';
import type { Cocktail } from '$lib/types/cocktails';
import type { LogicMode } from '$lib/types/filters';
import { getCocktailIngredientSlugs } from '$lib/utils/ingredients';

/**
 * Check if a cocktail matches the selected tags and ingredients. Both form a single pool that the
 * logic mode applies to, so OR keeps a cocktail with any one of the tags or ingredients.
 * Ingredients that only appear in a variant count too.
 */
export function matchesFilters(
	cocktail: Cocktail,
	tags: Tag[],
	ingredients: Ingredient[],
	mode: LogicMode
): boolean {
	if (tags.length === 0 && ingredients.length === 0) return true;

	const present = tags.map((tag) => (cocktail.tags ?? []).some((t) => t.label === tag.label));
	if (ingredients.length > 0) {
		const slugs = getCocktailIngredientSlugs(cocktail);
		present.push(...ingredients.map((ingredient) => slugs.has(ingredient.slug)));
	}

	switch (mode) {
		case 'AND':
			return present.every(Boolean);
		case 'OR':
			return present.some(Boolean);
		case 'NOT AND':
			// Exclude only if every selected filter is present
			return !present.every(Boolean);
		case 'NOT OR':
			// Exclude if any selected filter is present
			return !present.some(Boolean);
		default:
			return true;
	}
}
