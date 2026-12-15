import { CocktailMethod } from '$lib/enums/methods';
import { ServedIn } from '$lib/enums/served-in';
import type { Cocktail } from '$lib/types/cocktails';
import { Ingredients } from '../all-ingredients';
import { Tags } from '../all-tags';
import { Ice } from '$lib/enums/ice';

const MICHELADA: Cocktail = {
	title: 'Michelada',
	description: 'Mexican lager, lime, worcestershire sauce, valentina hot sauce, salt, tajin rim.',
	imagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/cocktails/full-webp/michelada.webp',
	thumbnailImagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/cocktails/thumbnail-webp/michelada.webp',
	slug: 'michelada',
	method: CocktailMethod.Built,
	servedIn: ServedIn.PintGlass,
	ice: Ice.None,
	hasStraw: false,
	ingredients: [
		{
			amount: '12oz',
			ingredient: Ingredients.BeerAndWine.TECATE_MEXICAN_LAGER
		},
		{
			label: '1 lime (minus a wedge), juiced',
			ingredient: Ingredients.Citrus.LIME
		},
		'3 shakes Worcestershire sauce',
		'5 shakes Valentina hot sauce',
		{
			label: 'Pinch of salt',
			ingredient: Ingredients.Other.SALT
		},
		'Garnish: Tajin/Chamoy rim',
		{
			label: 'Garnish: Lime wedge',
			ingredient: Ingredients.Citrus.LIME_GARNISH
		}
	],
	notes:
		'Add all ingredients besides beer into a glass, then top with the beer. Tecate is our preference.',
	tags: [
		Tags.BaseAlcohol.BEER,
		Tags.Origin.FOLK,
		Tags.AlcoholLevel.LOW,
		Tags.FlavorProfile.BUBBLY,
		Tags.FlavorProfile.CITRUS,
		Tags.FlavorProfile.SPICED,
		Tags.FlavorProfile.DRY,
		Tags.Technique.BUILT,
		Tags.ServedIn.PINT_GLASS,
		Tags.PrepTime.SIMPLE_PREP
	]
};

export default MICHELADA;
