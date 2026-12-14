import { CocktailMethod } from '$lib/enums/methods';
import { ServedIn } from '$lib/enums/served-in';
import type { Cocktail } from '$lib/types/cocktails';
import { Ingredients } from '../all-ingredients';
import { Tags } from '../all-tags';
import { Ice } from '$lib/enums/ice';
import TAYLOR_PHILLIPS from '$lib/data/bartenders/taylor-phillips';

const UNDER_THE_MISTLETOE: Cocktail = {
	title: 'Under the Mistletoe',
	description:
		'Black spiced rum, cherry heering, amaro nonino, lemon, rich simple, rosemary, egg white.',
	imagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/cocktails/full-webp/under-the-mistletoe.webp',
	thumbnailImagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/cocktails/thumbnail-webp/under-the-mistletoe.webp',
	slug: 'under-the-mistletoe',
	createdBy: TAYLOR_PHILLIPS,
	method: CocktailMethod.Shaken,
	servedIn: ServedIn.CoupeGlass,
	ice: Ice.None,
	hasStraw: false,
	ingredients: [
		{
			amount: '1.5oz',
			ingredient: Ingredients.BaseSpirits.KRAKEN_BLACK_SPICED
		},
		{
			amount: '.5oz',
			ingredient: Ingredients.Liqueurs.CHERRY_HEERING
		},
		{
			amount: '.5oz',
			ingredient: Ingredients.Liqueurs.AMARO_NONINO
		},
		{
			amount: '.5oz',
			ingredient: Ingredients.Citrus.LEMON
		},
		{
			amount: '.5oz',
			ingredient: Ingredients.Syrups.RICH_SIMPLE_SYRUP
		},
		{
			label: '1 Rosemary sprig',
			ingredient: Ingredients.HerbsAndSpices.ROSEMARY
		},
		{
			label: '1 Egg white',
			ingredient: Ingredients.Other.EGG
		},
		{
			label: 'Garnish: Rosemary sprig',
			ingredient: Ingredients.HerbsAndSpices.ROSEMARY
		}
	],
	notes:
		'Muddle the rosemary sprig into the rich simple syrup in the shaker, then add the remaining ingredients. Dry shake, then shake with ice and double strain into a coupe. Garnish with a fresh rosemary sprig. Adapted from Taylor Phillips of Crave Fishbar, New York City, originally created for the 2023 Heering Cherry Christmas Cocktail Competition.',
	tags: [
		Tags.BaseAlcohol.RUM,
		Tags.FlavorProfile.FRUITY,
		Tags.FlavorProfile.HERBAL,
		Tags.FlavorProfile.SPICED,
		Tags.FlavorProfile.CITRUS,
		Tags.Technique.SHAKEN,
		Tags.Style.SOUR,
		Tags.Origin.MODERN,
		Tags.ServedIn.COUPE_GLASS
	]
};

export default UNDER_THE_MISTLETOE;
