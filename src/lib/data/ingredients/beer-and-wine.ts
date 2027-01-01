import { IngredientType } from '$lib/enums/ingredientType';
import type { IngredientCategory, Ingredient } from '$lib/types/ingredients';

// Beer
const BITBURGER_PILS: Ingredient = {
	title: 'Bitburger Pils',
	slug: 'bitburger-pils',
	carbonated: true,
	abv: 4.8,
	costPerOz: 19 / (11.2 * 12)
};
const ERDINGER_WEISSBIER: Ingredient = {
	title: 'Erdinger Weißbier',
	slug: 'erdinger-weissbier',
	carbonated: true,
	abv: 5.3,
	costPerOz: 8 / (16.9 * 4)
};
const GUINNESS_DRAUGHT: Ingredient = {
	title: 'Guinness Draught',
	slug: 'guinness-draught',
	carbonated: true,
	abv: 4.2,
	costPerOz: 18 / (14.9 * 8)
};
const MILLER_HIGH_LIFE: Ingredient = {
	title: 'Miller High Life',
	slug: 'miller-high-life',
	carbonated: true,
	abv: 4.6,
	costPerOz: 0.1
};
const PUMPKIN_ALE: Ingredient = {
	title: 'Pumpkin Ale',
	slug: 'pumpkin-ale',
	carbonated: true,
	abv: 4.5,
	costPerOz: 12 / 72
};
const SHINER_CHEER: Ingredient = {
	title: 'Shiner Cheer',
	slug: 'shiner-cheer',
	carbonated: true,
	abv: 5.4,
	costPerOz: 10 / 72
};
const TECATE_MEXICAN_LAGER: Ingredient = {
	title: 'Tecate Mexican Lager',
	slug: 'tecate-mexican-lager',
	carbonated: true,
	abv: 4.5,
	costPerOz: 16 / (12 * 18)
};

// Wine
const CABERNET_SAUVIGNON: Ingredient = {
	title: 'Cabernet Sauvignon',
	slug: 'cabernet-sauvignon',
	abv: 13.5,
	costPerOz: 0.16
};
const COCCHI_VERMOUTH_DI_TORINO: Ingredient = {
	title: 'Cocchi Vermouth di Torino',
	slug: 'cocchi-vermouth-di-torino',
	group: 'Sweet Vermouth',
	abv: 16,
	costPerOz: 22 / 25
};
const DOLIN_VERMOUTH_DRY: Ingredient = {
	title: 'Dolin Vermouth Dry',
	slug: 'dolin-vermouth-dry',
	group: 'Dry Vermouth',
	abv: 17.5,
	costPerOz: 16 / 25
};
const TEMPRANILLO: Ingredient = {
	title: 'Tempranillo',
	slug: 'tempranillo',
	abv: 13.5,
	costPerOz: 12 / 25
};

// Sparkling
const CHAMPAGNE: Ingredient = {
	title: 'Champagne',
	slug: 'champagne',
	carbonated: true,
	abv: 12,
	costPerOz: 5 / 25
};
const PROSECCO: Ingredient = {
	title: 'Prosecco',
	slug: 'prosecco',
	carbonated: true,
	abv: 11,
	costPerOz: 5 / 25
};

export const BEER_AND_WINE: IngredientCategory = {
	label: 'Beer & Wine',
	type: IngredientType.Alcoholic,
	color: '#10b981', // softer emerald green (matching Flavor Profile tag)
	subcategories: [
		{
			label: 'Beer',
			ingredients: [
				BITBURGER_PILS,
				ERDINGER_WEISSBIER,
				GUINNESS_DRAUGHT,
				MILLER_HIGH_LIFE,
				PUMPKIN_ALE,
				SHINER_CHEER,
				TECATE_MEXICAN_LAGER
			]
		},
		{
			label: 'Wine',
			ingredients: [CABERNET_SAUVIGNON, COCCHI_VERMOUTH_DI_TORINO, DOLIN_VERMOUTH_DRY, TEMPRANILLO]
		},
		{
			label: 'Sparkling',
			ingredients: [CHAMPAGNE, PROSECCO]
		}
	]
};

export const INGREDIENTS = {
	// Beer
	BITBURGER_PILS,
	ERDINGER_WEISSBIER,
	GUINNESS_DRAUGHT,
	MILLER_HIGH_LIFE,
	PUMPKIN_ALE,
	SHINER_CHEER,
	TECATE_MEXICAN_LAGER,

	// Wine
	CABERNET_SAUVIGNON,
	COCCHI_VERMOUTH_DI_TORINO,
	DOLIN_VERMOUTH_DRY,
	TEMPRANILLO,

	// Sparkling
	CHAMPAGNE,
	PROSECCO
};
