import { CocktailMethod } from '$lib/enums/methods';
import { ServedIn } from '$lib/enums/served-in';
import type { Cocktail } from '$lib/types/cocktails';
import { Ingredients } from '../all-ingredients';
import { Tags } from '../all-tags';
import { Ice } from '$lib/enums/ice';

const CANELAZO: Cocktail = {
	title: 'Canelazo',
	description:
		'Cachaça, orange, cinnamon, clove, star anise, brown sugar, tiki bitters, hot water.',
	imagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/cocktails/full-webp/canelazo.webp',
	thumbnailImagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/cocktails/thumbnail-webp/canelazo.webp',
	slug: 'canelazo',
	method: CocktailMethod.Batched,
	servedIn: ServedIn.Mug,
	ice: Ice.Hot,
	hasStraw: false,
	servings: 5,
	ingredients: [
		{
			amount: '4 cups',
			ingredient: Ingredients.Other.WATER
		},
		{
			amount: '6oz',
			ingredient: Ingredients.BaseSpirits.LEBLON
		},
		{
			amount: '2oz',
			label: 'Peel and juice of 1 orange',
			ingredient: Ingredients.Citrus.ORANGE
		},
		{
			amount: '.5oz',
			ingredient: Ingredients.Citrus.LIME
		},
		{
			label: '3 cinnamon sticks',
			ingredient: Ingredients.HerbsAndSpices.CINNAMON
		},
		{
			label: '4 Cloves',
			ingredient: Ingredients.HerbsAndSpices.CLOVE
		},
		'1 whole star anise pod',
		{
			label: '1/3C brown sugar',
			ingredient: Ingredients.Other.SUGAR
		},
		{
			amount: '5 dashes',
			ingredient: Ingredients.Bitters.TIKI
		}
	],
	tags: [
		Tags.FlavorProfile.SPICED,
		Tags.FlavorProfile.CITRUS,
		Tags.Temperature.HOT,
		Tags.Technique.BATCHED,
		Tags.Origin.FOLK,
		Tags.AlcoholLevel.LOW,
		Tags.ServedIn.MUG,
		Tags.PrepTime.COMPLEX_PREP
	],
	notes:
		'Simmer (do not boil) for 15 minutes without Cachaça. Remove from heat, strain, then add Cachaça and bitters. Or optionally, allow each guest to add their own Cachaça to the drink.'
};

export default CANELAZO;
