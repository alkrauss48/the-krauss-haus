import type { PageLoad } from './$types';
import { visibleIngredientCategories } from '$lib/data/all-ingredients';
import { readIngredientsView } from '$lib/utils/ingredients-view';

export const load: PageLoad = ({ url }) => ({
	view: readIngredientsView(url.searchParams, visibleIngredientCategories)
});
