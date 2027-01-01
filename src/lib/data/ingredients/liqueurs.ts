import { IngredientType } from '$lib/enums/ingredientType';
import type { IngredientCategory, Ingredient } from '$lib/types/ingredients';
import CREME_DE_CACAO_RECIPE from '$lib/data/recipes/creme-de-cacao';
import LIMONCELLO_RECIPE from '$lib/data/recipes/limoncello';
import EGGNOG_RECIPE from '$lib/data/recipes/eggnog';
import FALERNUM_RECIPE from '$lib/data/recipes/falernum';
import PERSIAN_SPICE_LIQUEUR_RECIPE from '$lib/data/recipes/persian-spice-liqueur';
import DRY_CURACAO_RECIPE from '$lib/data/recipes/dry-curacao';
import HOUSE_DARK_BERRY_CREME_RECIPE from '$lib/data/recipes/house-dark-berry-creme';
import STONE_FRUIT_LIQUEUR_RECIPE from '$lib/data/recipes/stone-fruit-liqueur';
import LAVENDER_LIQUEUR_RECIPE from '$lib/data/recipes/lavender-liqueur';
import MAMA_JUANA_RECIPE from '$lib/data/recipes/mama-juana';

// Amaro
const AMARO_LUCANO: Ingredient = {
	title: 'Amaro Lucano',
	slug: 'amaro-lucano',
	abv: 28,
	costPerOz: 30 / 25
};
const AMARO_NONINO: Ingredient = {
	title: 'Amaro Nonino',
	slug: 'amaro-nonino',
	abv: 35,
	costPerOz: 50 / 25
};
const APEROL: Ingredient = {
	title: 'Aperol',
	slug: 'aperol',
	abv: 11,
	costPerOz: 30 / 25
};
const CAMPARI: Ingredient = {
	title: 'Campari',
	slug: 'campari',
	abv: 24,
	costPerOz: 35 / 25
};
const FERNET_BRANCA: Ingredient = {
	title: 'Fernet Branca',
	slug: 'fernet-branca',
	abv: 39,
	costPerOz: 32 / 25
};

// Herbal
const BENEDICTINE: Ingredient = {
	title: 'Benedictine',
	slug: 'benedictine',
	abv: 40,
	costPerOz: 30 / 25
};
const GREEN_CHARTREUSE: Ingredient = {
	title: 'Green Chartreuse',
	slug: 'green-chartreuse',
	abv: 55,
	costPerOz: 80 / 23.67
};
const JAGERMEISTER: Ingredient = {
	title: 'Jägermeister',
	slug: 'jagermeister',
	abv: 35,
	costPerOz: 22 / 25
};
const PIMMS: Ingredient = {
	title: "Pimm's #1",
	slug: 'pimms',
	abv: 25,
	costPerOz: 30 / 33
};
const YELLOW_CHARTREUSE: Ingredient = {
	title: 'Yellow Chartreuse',
	slug: 'yellow-chartreuse',
	abv: 43,
	costPerOz: 80 / 23.67
};

// Fruit & Citrus
const APPLE_STRUDEL_LIQUEUER: Ingredient = {
	title: 'Apple Strudel Liqueuer',
	slug: 'apple-strudel-liqueuer',
	abv: 20,
	costPerOz: 25 / 25
};
const LIMONCELLO: Ingredient = {
	title: 'Limoncello',
	slug: 'limoncello',
	recipe: LIMONCELLO_RECIPE,
	abv: 31,
	costPerOz: 10 / 33
};
const DRY_CURACAO: Ingredient = {
	title: 'Dry Curaçao',
	slug: 'dry-curacao',
	recipe: DRY_CURACAO_RECIPE,
	abv: 40,
	costPerOz: 12 / 33
};
const COINTREAU: Ingredient = {
	title: 'Cointreau',
	slug: 'cointreau',
	abv: 40,
	costPerOz: 33 / 25
};
const CHERRY_HEERING: Ingredient = {
	title: 'Cherry Heering',
	slug: 'cherry-heering',
	abv: 24,
	costPerOz: 30 / 25
};
const MARASCHINO_LIQUEUER: Ingredient = {
	title: 'Maraschino Liqueuer',
	slug: 'maraschino-liqueuer',
	abv: 32,
	costPerOz: 40 / 25
};
const STONE_FRUIT_LIQUEUR: Ingredient = {
	title: 'Stone Fruit Liqueur',
	slug: 'stone-fruit-liqueur',
	recipe: STONE_FRUIT_LIQUEUR_RECIPE,
	abv: 28,
	costPerOz: 11 / 25
};
const HOUSE_DARK_BERRY_CREME: Ingredient = {
	title: 'Dark Berry Liqueur',
	slug: 'house-dark-berry-creme',
	recipe: HOUSE_DARK_BERRY_CREME_RECIPE,
	abv: 24,
	costPerOz: 15 / 21.667
};

// Nut & Spice
const ALLSPICE_DRAM: Ingredient = {
	title: 'Allspice Dram',
	slug: 'allspice-dram',
	abv: 22.5,
	costPerOz: 30 / 25
};
const LICOR_43: Ingredient = {
	title: 'Licor 43',
	slug: 'licor-43',
	abv: 31,
	costPerOz: 35 / 25
};
const MAMA_JUANA: Ingredient = {
	title: 'Mama Juana',
	slug: 'mama-juana',
	recipe: MAMA_JUANA_RECIPE,
	abv: 24,
	costPerOz: 22 / 16
};
const LAZZARONI: Ingredient = {
	title: 'Lazzaroni',
	slug: 'lazzaroni',
	group: 'Amaretto',
	abv: 24,
	costPerOz: 30 / 25
};
const EGGNOG: Ingredient = {
	title: 'Eggnog',
	slug: 'eggnog',
	recipe: EGGNOG_RECIPE,
	abv: 11,
	costPerOz: 27 / 95
};
const FALERNUM: Ingredient = {
	title: 'Falernum',
	slug: 'falernum',
	recipe: FALERNUM_RECIPE,
	abv: 23,
	costPerOz: 13 / 24
};
const FRANGELICO: Ingredient = {
	title: 'Frangelico',
	slug: 'frangelico',
	abv: 20,
	costPerOz: 26 / 25
};
const GOLDSCHLAGER: Ingredient = {
	title: 'Goldschläger',
	slug: 'goldschlager',
	abv: 43,
	costPerOz: 25 / 25
};

// Floral, Coffee & Specialty
const CHAREAU: Ingredient = {
	title: 'Chareau',
	slug: 'chareau',
	abv: 25,
	costPerOz: 35 / 25
};
const CREME_DE_CACAO: Ingredient = {
	title: 'Crème de Cacao',
	slug: 'creme-de-cacao',
	recipe: CREME_DE_CACAO_RECIPE,
	abv: 25,
	costPerOz: 11 / 21
};
const ELDERFLOWER_LIQUEUR: Ingredient = {
	title: 'Elderflower Liqueur',
	slug: 'elderflower-liqueur',
	abv: 20,
	costPerOz: 25 / 25
};
const ITALICUS: Ingredient = {
	title: 'Italicus',
	slug: 'italicus',
	abv: 20,
	costPerOz: 32 / 25
};
const LAVENDER_LIQUEUR: Ingredient = {
	title: 'Lavender Liqueur',
	slug: 'lavender-liqueur',
	abv: 28,
	costPerOz: 1.5 / 7,
	recipe: LAVENDER_LIQUEUR_RECIPE
};
const MR_BLACK: Ingredient = {
	title: 'Mr. Black',
	slug: 'mr-black',
	group: 'Coffee Liqueur',
	abv: 25,
	costPerOz: 30 / 25
};
const PERSIAN_SPICE_LIQUEUR: Ingredient = {
	title: 'Persian Spice Liqueur',
	slug: 'persian-spice-liqueur',
	recipe: PERSIAN_SPICE_LIQUEUR_RECIPE,
	abv: 31,
	costPerOz: 8 / 25
};

export const LIQUEURS: IngredientCategory = {
	label: 'Liqueurs',
	type: IngredientType.Alcoholic,
	color: '#0891b2', // softer teal blue (matching Style tag)
	subcategories: [
		{
			label: 'Amaro',
			ingredients: [AMARO_LUCANO, AMARO_NONINO, APEROL, CAMPARI, FERNET_BRANCA]
		},
		{
			label: 'Herbal',
			ingredients: [BENEDICTINE, GREEN_CHARTREUSE, JAGERMEISTER, PIMMS, YELLOW_CHARTREUSE]
		},
		{
			label: 'Fruit & Citrus',
			ingredients: [
				APPLE_STRUDEL_LIQUEUER,
				LIMONCELLO,
				DRY_CURACAO,
				COINTREAU,
				CHERRY_HEERING,
				HOUSE_DARK_BERRY_CREME,
				MARASCHINO_LIQUEUER,
				STONE_FRUIT_LIQUEUR
			]
		},
		{
			label: 'Nut & Spice',
			ingredients: [
				ALLSPICE_DRAM,
				EGGNOG,
				FALERNUM,
				FRANGELICO,
				GOLDSCHLAGER,
				LAZZARONI,
				LICOR_43,
				MAMA_JUANA
			]
		},
		{
			label: 'Floral, Coffee & Specialty',
			ingredients: [
				CHAREAU,
				CREME_DE_CACAO,
				ELDERFLOWER_LIQUEUR,
				ITALICUS,
				LAVENDER_LIQUEUR,
				MR_BLACK,
				PERSIAN_SPICE_LIQUEUR
			]
		}
	]
};

export const INGREDIENTS = {
	// Bitters & Herbal
	AMARO_LUCANO,
	AMARO_NONINO,
	APEROL,
	BENEDICTINE,
	CAMPARI,
	FERNET_BRANCA,
	GREEN_CHARTREUSE,
	JAGERMEISTER,
	PIMMS,
	YELLOW_CHARTREUSE,

	// Fruit & Citrus
	APPLE_STRUDEL_LIQUEUER,
	LIMONCELLO,
	DRY_CURACAO,
	COINTREAU,
	CHERRY_HEERING,
	HOUSE_DARK_BERRY_CREME,
	MARASCHINO_LIQUEUER,
	STONE_FRUIT_LIQUEUR,

	// Nut & Spice
	ALLSPICE_DRAM,
	EGGNOG,
	FALERNUM,
	FRANGELICO,
	GOLDSCHLAGER,
	LAZZARONI,
	LICOR_43,
	MAMA_JUANA,

	// Floral, Coffee & Specialty
	CHAREAU,
	CREME_DE_CACAO,
	ELDERFLOWER_LIQUEUR,
	ITALICUS,
	LAVENDER_LIQUEUR,
	MR_BLACK,
	PERSIAN_SPICE_LIQUEUR
};
