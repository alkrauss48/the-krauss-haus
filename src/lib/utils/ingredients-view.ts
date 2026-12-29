import { IngredientType } from '$lib/enums/ingredientType';
import type { IngredientCategory } from '$lib/types/ingredients';
import { filterIngredientCategoriesBySearch } from '$lib/utils/ingredients';

/** What the ingredients page is showing, and how that is kept in the query string. */
export type IngredientTypeFilter = IngredientType | 'homemade' | null;

export interface IngredientsView {
	type: IngredientTypeFilter;
	search: string;
	/** Labels of the expanded categories. */
	expanded: string[];
}

const TYPE_FILTERS = [IngredientType.Alcoholic, IngredientType.NonAlcoholic, 'homemade'] as const;

/** URL-friendly form of a label, e.g. "Syrups & Sugars" -> "syrups-and-sugars". */
export function toUrlKey(label: string): string {
	return label.toLowerCase().replace(/&/g, 'and').replace(/\s+/g, '-');
}

/** Categories left after the type tab and the search bar, in that order. */
export function filterIngredientCategories(
	categories: IngredientCategory[],
	type: IngredientTypeFilter,
	search: string
): IngredientCategory[] {
	return filterIngredientCategoriesBySearch(filterByType(categories, type), search);
}

/** Without an `open` param the default applies: every match while searching, otherwise none. */
export function readIngredientsView(
	params: URLSearchParams,
	categories: IngredientCategory[]
): IngredientsView {
	const type = TYPE_FILTERS.find((filter) => toUrlKey(filter) === params.get('type')) ?? null;
	const search = params.get('search') ?? '';
	const openKeys = params.get('open')?.split(',');
	const expanded = openKeys
		? categories.map(({ label }) => label).filter((label) => openKeys.includes(toUrlKey(label)))
		: defaultExpanded(categories, type, search);

	return { type, search, expanded };
}

/**
 * Defaults are left out, so an untouched page keeps a clean URL. An empty `open` is
 * meaningful: it is a search whose results have all been collapsed.
 */
export function writeIngredientsView(
	params: URLSearchParams,
	view: IngredientsView,
	categories: IngredientCategory[]
): void {
	const search = view.search.trim();
	setOrDelete(params, 'search', search || null);
	setOrDelete(params, 'type', view.type && toUrlKey(view.type));

	const defaults = defaultExpanded(categories, view.type, search);
	const isDefault =
		defaults.length === view.expanded.length &&
		defaults.every((label) => view.expanded.includes(label));
	setOrDelete(params, 'open', isDefault ? null : view.expanded.map(toUrlKey).join(','));
}

function defaultExpanded(
	categories: IngredientCategory[],
	type: IngredientTypeFilter,
	search: string
): string[] {
	if (!search.trim()) return [];
	return filterIngredientCategories(categories, type, search).map(({ label }) => label);
}

function filterByType(
	categories: IngredientCategory[],
	type: IngredientTypeFilter
): IngredientCategory[] {
	if (!type) return categories;
	if (type !== 'homemade') return categories.filter((category) => category.type === type);

	// Homemade: only ingredients with a recipe, dropping whatever that leaves empty
	return categories
		.map((category) => ({
			...category,
			subcategories: category.subcategories
				.map((subcategory) => ({
					...subcategory,
					ingredients: subcategory.ingredients.filter(({ recipe }) => recipe !== undefined)
				}))
				.filter(({ ingredients }) => ingredients.length > 0)
		}))
		.filter(({ subcategories }) => subcategories.length > 0);
}

function setOrDelete(params: URLSearchParams, key: string, value: string | null): void {
	if (value === null) {
		params.delete(key);
	} else {
		params.set(key, value);
	}
}
