import { CocktailMethod } from '$lib/enums/methods';
import { ServedIn } from '$lib/enums/served-in';
import type { Cocktail } from '$lib/types/cocktails';
import { Ingredients } from '../all-ingredients';
import { Tags } from '../all-tags';
import { Ice } from '$lib/enums/ice';

const PAINKILLER: Cocktail = {
	title: 'Painkiller',
	description: 'Demerara rum, pineapple, cream of coconut, orange, tiki bitters, nutmeg.',
	imagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/cocktails/full-webp/painkiller.webp',
	thumbnailImagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/cocktails/thumbnail-webp/painkiller.webp',
	slug: 'painkiller',
	method: CocktailMethod.Shaken,
	servedIn: ServedIn.TikiMug,
	ice: Ice.Crushed,
	hasStraw: true,
	ingredients: [
		{
			amount: '2oz',
			ingredient: Ingredients.BaseSpirits.HAMILTON_86
		},
		{
			amount: '4oz',
			ingredient: Ingredients.Citrus.PINEAPPLE
		},
		{
			amount: '1oz',
			ingredient: Ingredients.Citrus.ORANGE
		},
		{
			amount: '1oz',
			ingredient: Ingredients.Other.CREAM_OF_COCONUT
		},
		{
			amount: '1 dash',
			ingredient: Ingredients.Bitters.TIKI
		},
		{
			label: 'Garnish: Freshly grated nutmeg',
			ingredient: Ingredients.HerbsAndSpices.NUTMEG
		}
	],
	notes:
		'Originated in the 1970s at the Soggy Dollar Bar on Jost Van Dyke in the British Virgin Islands, which has no dock, so guests swim ashore and pay in soggy cash.',
	tags: [
		Tags.BaseAlcohol.RUM,
		Tags.FlavorProfile.FRUITY,
		Tags.FlavorProfile.CITRUS,
		Tags.FlavorProfile.CREAMY,
		Tags.Technique.SHAKEN,
		Tags.Style.TIKI,
		Tags.Origin.CLASSIC,
		Tags.ServedIn.TIKI_MUG
	]
};

export default PAINKILLER;
