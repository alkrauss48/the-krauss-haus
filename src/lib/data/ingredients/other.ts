import { IngredientType } from '$lib/enums/ingredientType';
import type { IngredientCategory, Ingredient } from '$lib/types/ingredients';
import CRANBERRY_CORDIAL_RECIPE from '$lib/data/recipes/cranberry-cordial';
import TOM_AND_JERRY_BATTER_RECIPE from '$lib/data/recipes/tom-and-jerry-batter';

const CRANBERRY_CORDIAL: Ingredient = {
	title: 'Cranberry Cordial',
	slug: 'cranberry-cordial',
	recipe: CRANBERRY_CORDIAL_RECIPE,
	costPerOz: 0.25
};
const CREAM_OF_COCONUT: Ingredient = {
	title: 'Cream of Coconut',
	slug: 'cream-of-coconut',
	costPerOz: 0.3
};
const CUCUMBER: Ingredient = {
	title: 'Cucumber',
	slug: 'cucumber',
	costPerOz: 0.25
};
const EGG: Ingredient = {
	title: 'Egg',
	slug: 'egg',
	costPerOz: 5 / 12
};
const HEAVY_CREAM: Ingredient = {
	title: 'Heavy Cream',
	slug: 'heavy-cream',
	costPerOz: 4 / 16
};
const ICE: Ingredient = {
	title: 'Ice',
	slug: 'ice',
	hidden: true
};
const MARASCHINO_CHERRY: Ingredient = {
	title: 'Maraschino Cherry',
	slug: 'maraschino-cherry',
	costPerOz: 0.2
};
const ORANGE_BLOSSOM_WATER: Ingredient = {
	title: 'Orange Blossom Water',
	slug: 'orange-blossom-water'
};
const SALT: Ingredient = {
	title: 'Salt',
	slug: 'salt'
};
const STRAWBERRY: Ingredient = {
	title: 'Strawberry',
	slug: 'strawberry',
	costPerOz: 4 / 16
};
const SUGAR: Ingredient = {
	title: 'Sugar',
	slug: 'sugar'
};
const ESPRESSO: Ingredient = {
	title: 'Espresso',
	slug: 'espresso',
	costPerOz: 0.2
};
const TOM_AND_JERRY_BATTER: Ingredient = {
	title: 'Tom and Jerry Batter',
	slug: 'tom-and-jerry-batter',
	recipe: TOM_AND_JERRY_BATTER_RECIPE,
	costPerOz: 0.35
};
const WATER: Ingredient = {
	title: 'Water',
	slug: 'water',
	hidden: true
};

export const OTHER: IngredientCategory = {
	label: 'Other',
	type: IngredientType.NonAlcoholic,
	color: '#6b7280', // neutral gray (complementary to existing palette)
	subcategories: [
		{
			label: 'Default',
			ingredients: [
				CRANBERRY_CORDIAL,
				CREAM_OF_COCONUT,
				CUCUMBER,
				EGG,
				ESPRESSO,
				HEAVY_CREAM,
				ICE,
				MARASCHINO_CHERRY,
				ORANGE_BLOSSOM_WATER,
				SALT,
				STRAWBERRY,
				SUGAR,
				TOM_AND_JERRY_BATTER,
				WATER
			]
		}
	]
};

export const INGREDIENTS = {
	CRANBERRY_CORDIAL,
	CREAM_OF_COCONUT,
	CUCUMBER,
	EGG,
	ESPRESSO,
	HEAVY_CREAM,
	ICE,
	MARASCHINO_CHERRY,
	ORANGE_BLOSSOM_WATER,
	SALT,
	STRAWBERRY,
	SUGAR,
	TOM_AND_JERRY_BATTER,
	WATER
};
