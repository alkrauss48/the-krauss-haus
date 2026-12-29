import { IngredientType } from '$lib/enums/ingredientType';
import type { IngredientCategory, Ingredient } from '$lib/types/ingredients';

const ANGOSTURA: Ingredient = {
	title: 'Angostura Bitters',
	slug: 'angostura-bitters',
	abv: 44.7,
	costPerOz: 3
};
const PEYCHAUDS: Ingredient = {
	title: "Peychaud's Bitters",
	slug: 'peychauds-bitters',
	abv: 35,
	costPerOz: 4
};
const ORANGE: Ingredient = {
	title: 'Orange Bitters',
	slug: 'orange-bitters',
	abv: 45,
	costPerOz: 4
};
const CELERY: Ingredient = {
	title: 'Celery Bitters',
	slug: 'celery-bitters',
	abv: 44,
	costPerOz: 4
};
const BLACK_WALNUT: Ingredient = {
	title: 'Black Walnut Bitters',
	slug: 'black-walnut-bitters',
	abv: 6.4,
	costPerOz: 4
};
const XOCOLATL: Ingredient = {
	title: 'Xocolatl Bitters',
	slug: 'xocolatl-bitters',
	abv: 53,
	costPerOz: 4
};
const HERBSTURA: Ingredient = {
	title: 'Herbstura',
	slug: 'herbstura',
	abv: 57,
	costPerOz: 3
};
const CHILI: Ingredient = {
	title: 'Chili Bitters',
	slug: 'chili-bitters',
	abv: 46,
	costPerOz: 4
};
const GRAPEFRUIT: Ingredient = {
	title: 'Grapefruit Bitters',
	slug: 'grapefruit-bitters',
	abv: 53,
	costPerOz: 4
};
const TIKI: Ingredient = {
	title: 'Tiki Bitters',
	slug: 'tiki-bitters',
	abv: 44,
	costPerOz: 4
};

export const BITTERS: IngredientCategory = {
	label: 'Bitters',
	type: IngredientType.Alcoholic,
	color: '#a3a3a3', // soft warm gray (matching Origin tag)
	subcategories: [
		{
			label: 'Default',
			ingredients: [
				ANGOSTURA,
				PEYCHAUDS,
				ORANGE,
				CELERY,
				BLACK_WALNUT,
				XOCOLATL,
				HERBSTURA,
				CHILI,
				GRAPEFRUIT,
				TIKI
			]
		}
	]
};

export const INGREDIENTS = {
	ANGOSTURA,
	PEYCHAUDS,
	ORANGE,
	CELERY,
	BLACK_WALNUT,
	XOCOLATL,
	HERBSTURA,
	CHILI,
	GRAPEFRUIT,
	TIKI
};
