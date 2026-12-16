import { IngredientType } from '$lib/enums/ingredientType';
import type { IngredientCategory, Ingredient } from '$lib/types/ingredients';
import AQUAVIT_RECIPE from '$lib/data/recipes/aquavit';
import CARAMEL_VODKA_RECIPE from '$lib/data/recipes/caramel-vodka';
import CITRON_VODKA_RECIPE from '$lib/data/recipes/citron-vodka';
import JALAPENO_TEQUILA_RECIPE from '$lib/data/recipes/jalapeno-tequila';
import PEPPERMINT_VODKA_RECIPE from '$lib/data/recipes/peppermint-vodka';

// Rum
const APPLETON_ESTATE_12_YEAR: Ingredient = {
	title: 'Appleton Estate 12-Year',
	slug: 'appleton-estate-12-year',
	group: 'Jamaican Rum',
	abv: 43,
	costPerOz: 40 / 25
};
const APPLETON_ESTATE_SIGNATURE: Ingredient = {
	title: 'Appleton Estate Signature',
	slug: 'appleton-estate-signature',
	group: 'Jamaican Rum',
	abv: 40,
	costPerOz: 45 / 59
};
const CLEMENT_SELECT_BARREL: Ingredient = {
	title: 'Clement Select Barrel',
	slug: 'clement-select-barrel',
	group: 'Élevé sous bois Rhum Agricole',
	abv: 40,
	costPerOz: 34 / 25
};
const CORUBA: Ingredient = {
	title: 'Coruba',
	slug: 'coruba',
	group: 'Jamaican Rum',
	abv: 40,
	costPerOz: 20 / 33
};
const HAMILTON_151: Ingredient = {
	title: 'Hamilton 151',
	slug: 'hamilton-151',
	group: 'Overproof Demerara Rum',
	abv: 75.5,
	costPerOz: 30 / 25
};
const HAMILTON_86: Ingredient = {
	title: 'Hamilton 86',
	slug: 'hamilton-86',
	group: 'Demerara Rum',
	abv: 43,
	costPerOz: 22 / 25
};
const KRAKEN_BLACK_SPICED: Ingredient = {
	title: 'Kraken Black Spiced Rum',
	slug: 'kraken-black-spiced-rum',
	group: 'Spiced Rum',
	abv: 47,
	costPerOz: 25 / 33
};
const LEBLON: Ingredient = {
	title: 'Leblon',
	slug: 'leblon',
	group: 'Cachaça',
	abv: 40,
	costPerOz: 28 / 25
};
const NEISSON_BLANC: Ingredient = {
	title: 'Neisson Blanc',
	slug: 'neisson-blanc',
	group: 'Blanc Rhum Agricole',
	abv: 50,
	costPerOz: 42 / 33
};
const PLANTERAY_3_STARS: Ingredient = {
	title: 'Planteray 3 Stars',
	slug: 'planteray-3-stars',
	group: 'Blended Light Rum',
	abv: 41.2,
	costPerOz: 42 / 59
};
const PLANTERAY_OFTD: Ingredient = {
	title: 'Planteray OFTD',
	slug: 'planteray-oftd',
	group: 'Overproof Blended Rum',
	abv: 69,
	costPerOz: 32 / 33
};
const PROBITAS: Ingredient = {
	title: 'Probitas',
	slug: 'probitas',
	group: 'Blended Light Rum',
	abv: 47,
	costPerOz: 30 / 25
};
const SMITH_AND_CROSS: Ingredient = {
	title: 'Smith and Cross',
	slug: 'smith-and-cross',
	group: 'Overproof Jamaican Rum',
	abv: 57,
	costPerOz: 30 / 25
};
const WRAY_AND_NEPHEW: Ingredient = {
	title: 'Wray and Nephew',
	slug: 'wray-and-nephew',
	group: 'Overproof Jamaican Rum',
	abv: 63,
	costPerOz: 28 / 33
};

// Whiskey
const ELIJAH_CRAIG: Ingredient = {
	title: 'Elijah Craig',
	slug: 'elijah-craig',
	group: 'Bourbon',
	abv: 47,
	costPerOz: 30 / 25
};
const EVAN_WILLIAMS_BIB: Ingredient = {
	title: 'Evan Williams Bottled-in-Bond',
	slug: 'evan-williams-bib',
	group: 'Bourbon',
	abv: 50,
	costPerOz: 30 / 59
};
const LAPHROIG: Ingredient = {
	title: 'Laphroaig',
	slug: 'laphroaig',
	group: 'Single Malt Scotch Whisky',
	abv: 43,
	costPerOz: 65 / 25
};
const MONKEY_SHOULDER: Ingredient = {
	title: 'Monkey Shoulder',
	slug: 'monkey-shoulder',
	group: 'Blended Scotch Whisky',
	abv: 43,
	costPerOz: 35 / 25
};
const RITTENHOUSE: Ingredient = {
	title: 'Rittenhouse',
	slug: 'rittenhouse',
	group: 'Rye Whiskey',
	abv: 50,
	costPerOz: 26 / 25
};

// Brandy
const BOULARD_VSOP: Ingredient = {
	title: 'Boulard VSOP',
	slug: 'boulard-vsop',
	group: 'Calvados',
	abv: 40,
	costPerOz: 53 / 25
};
const LAIRDS_BIB: Ingredient = {
	title: "Laird's Bottled-in-Bond",
	slug: 'lairds-bib',
	group: 'Apple Brandy',
	abv: 50,
	costPerOz: 32 / 25
};
const ST_REMY_VSOP: Ingredient = {
	title: 'St-Rémy VSOP',
	slug: 'st-remy-vsop',
	group: 'Cognac',
	abv: 40,
	costPerOz: 28 / 59
};
const SCHLADERER: Ingredient = {
	title: 'Schladerer',
	slug: 'schladerer',
	group: 'Kirschwaßer',
	abv: 42,
	costPerOz: 41 / 25
};

// Agave
const CIMARRON_BLANCO: Ingredient = {
	title: 'Cimarron Blanco',
	slug: 'cimarron-blanco',
	group: 'Blanco Tequila',
	abv: 40,
	costPerOz: 28 / 33
};
const JALAPENO_TEQUILA: Ingredient = {
	title: 'Jalapeño Tequila',
	slug: 'jalapeno-tequila',
	recipe: JALAPENO_TEQUILA_RECIPE,
	abv: 40,
	costPerOz: 28 / 33
};
const CIMARRON_REPOSADO: Ingredient = {
	title: 'Cimarron Reposado',
	slug: 'cimarron-reposado',
	group: 'Reposado Tequila',
	abv: 40,
	costPerOz: 30 / 33
};
const DEL_MAGUY_VIDA: Ingredient = {
	title: 'Del Maguey Vida',
	slug: 'del-maguey-vida',
	group: 'Mezcal',
	abv: 42,
	costPerOz: 42 / 25
};

// Gin
const BOLS: Ingredient = {
	title: 'Bols',
	slug: 'bols',
	group: 'Genever',
	abv: 42,
	costPerOz: 37 / 25
};
const TANQUERAY: Ingredient = {
	title: 'Tanqueray',
	slug: 'tanqueray',
	group: 'London Dry Gin',
	abv: 47.3,
	costPerOz: 42 / 59
};

// Neutral Spirits
const VODKA: Ingredient = {
	title: 'Vodka',
	slug: 'vodka',
	abv: 40,
	costPerOz: (15 / 59) * 0.8
};
const CARAMEL_VODKA: Ingredient = {
	title: 'Caramel Vodka',
	slug: 'caramel-vodka',
	recipe: CARAMEL_VODKA_RECIPE,
	abv: 30,
	costPerOz: (15 / 59) * 0.8
};
const CITRON_VODKA: Ingredient = {
	title: 'Citron Vodka',
	slug: 'citron-vodka',
	recipe: CITRON_VODKA_RECIPE,
	abv: 40,
	costPerOz: (18 / 59) * 0.8
};
const PEPPERMINT_VODKA: Ingredient = {
	title: 'Peppermint Vodka',
	slug: 'peppermint-vodka',
	recipe: PEPPERMINT_VODKA_RECIPE,
	abv: 40,
	costPerOz: (18 / 59) * 0.8
};
const ABSINTHE: Ingredient = {
	title: 'Absinthe',
	slug: 'absinthe',
	abv: 70,
	costPerOz: 70 / 25
};
const AQUAVIT: Ingredient = {
	title: 'Aquavit',
	slug: 'aquavit',
	recipe: AQUAVIT_RECIPE,
	abv: 40,
	costPerOz: 9 / 33
};

export const BASE_SPIRITS: IngredientCategory = {
	label: 'Base Spirits',
	type: IngredientType.Alcoholic,
	color: '#a16207', // softer amber brown (matching Base Alcohol tag)
	subcategories: [
		{
			label: 'Rum',
			ingredients: [
				APPLETON_ESTATE_12_YEAR,
				APPLETON_ESTATE_SIGNATURE,
				CLEMENT_SELECT_BARREL,
				CORUBA,
				HAMILTON_151,
				HAMILTON_86,
				KRAKEN_BLACK_SPICED,
				LEBLON,
				NEISSON_BLANC,
				PLANTERAY_3_STARS,
				PLANTERAY_OFTD,
				PROBITAS,
				SMITH_AND_CROSS,
				WRAY_AND_NEPHEW
			]
		},
		{
			label: 'Whiskey',
			ingredients: [ELIJAH_CRAIG, EVAN_WILLIAMS_BIB, LAPHROIG, MONKEY_SHOULDER, RITTENHOUSE]
		},
		{
			label: 'Brandy',
			ingredients: [BOULARD_VSOP, LAIRDS_BIB, SCHLADERER, ST_REMY_VSOP]
		},
		{
			label: 'Agave',
			ingredients: [CIMARRON_BLANCO, JALAPENO_TEQUILA, CIMARRON_REPOSADO, DEL_MAGUY_VIDA]
		},
		{
			label: 'Gin',
			ingredients: [BOLS, TANQUERAY]
		},
		{
			label: 'Neutral Spirits',
			ingredients: [VODKA, CARAMEL_VODKA, CITRON_VODKA, PEPPERMINT_VODKA, ABSINTHE, AQUAVIT]
		}
	]
};

export const INGREDIENTS = {
	// Rum
	APPLETON_ESTATE_12_YEAR,
	APPLETON_ESTATE_SIGNATURE,
	CLEMENT_SELECT_BARREL,
	CORUBA,
	HAMILTON_151,
	HAMILTON_86,
	KRAKEN_BLACK_SPICED,
	LEBLON,
	NEISSON_BLANC,
	PLANTERAY_3_STARS,
	PLANTERAY_OFTD,
	PROBITAS,
	SMITH_AND_CROSS,
	WRAY_AND_NEPHEW,

	// Whiskey
	ELIJAH_CRAIG,
	EVAN_WILLIAMS_BIB,
	LAPHROIG,
	MONKEY_SHOULDER,
	RITTENHOUSE,

	// Brandy
	BOULARD_VSOP,
	LAIRDS_BIB,
	SCHLADERER,
	ST_REMY_VSOP,

	// Agave
	CIMARRON_BLANCO,
	JALAPENO_TEQUILA,
	CIMARRON_REPOSADO,
	DEL_MAGUY_VIDA,

	// Gin
	TANQUERAY,
	BOLS,

	// Neutral Spirits
	VODKA,
	CARAMEL_VODKA,
	CITRON_VODKA,
	PEPPERMINT_VODKA,
	ABSINTHE,
	AQUAVIT
};
