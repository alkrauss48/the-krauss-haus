import { CocktailMethod } from '$lib/enums/methods';
import { ServedIn } from '$lib/enums/served-in';
import type { Cocktail } from '$lib/types/cocktails';
import { Ingredients } from '../all-ingredients';
import { Tags } from '../all-tags';
import { Ice } from '$lib/enums/ice';

const SINGAPORE_SLING: Cocktail = {
	title: 'Singapore Sling',
	description:
		'Gin, cherry heering, benedictine, cointreau, grenadine, pineapple, lime, angostura bitters.',
	imagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/cocktails/full-webp/singapore-sling.webp',
	thumbnailImagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/cocktails/thumbnail-webp/singapore-sling.webp',
	slug: 'singapore-sling',
	method: CocktailMethod.Shaken,
	servedIn: ServedIn.HighballGlass,
	ice: Ice.SmallCubes,
	hasStraw: true,
	ingredients: [
		{
			amount: '1oz',
			ingredient: Ingredients.BaseSpirits.TANQUERAY
		},
		{
			amount: '2 tsp',
			ingredient: Ingredients.Liqueurs.CHERRY_HEERING
		},
		{
			amount: '2 tsp',
			ingredient: Ingredients.Liqueurs.BENEDICTINE
		},
		{
			amount: '2 tsp',
			ingredient: Ingredients.Liqueurs.COINTREAU
		},
		{
			amount: '2 tsp',
			ingredient: Ingredients.Syrups.GRENADINE
		},
		{
			amount: '2oz',
			ingredient: Ingredients.Citrus.PINEAPPLE
		},
		{
			amount: '.5oz',
			ingredient: Ingredients.Citrus.LIME
		},
		{
			amount: '2 dashes',
			ingredient: Ingredients.Bitters.ANGOSTURA
		},
		{
			label: 'Garnish: Pineapple wedge',
			ingredient: Ingredients.Citrus.PINEAPPLE_GARNISH
		},
		{
			label: 'Garnish: Maraschino cherry',
			ingredient: Ingredients.Other.MARASCHINO_CHERRY
		}
	],
	notes:
		"Created around 1915 by Ngiam Tong Boon at the Long Bar in Singapore's Raffles Hotel. The original recipe was lost for decades; the Long Bar now serves a reconstructed version.",
	tags: [
		Tags.BaseAlcohol.GIN,
		Tags.FlavorProfile.CITRUS,
		Tags.FlavorProfile.FRUITY,
		Tags.FlavorProfile.HERBAL,
		Tags.FlavorProfile.DECADENT,
		Tags.Technique.SHAKEN,
		Tags.Style.TIKI,
		Tags.Origin.CLASSIC,
		Tags.AlcoholLevel.HIGH,
		Tags.ServedIn.HIGHBALL_GLASS,
		Tags.PrepTime.COMPLEX_PREP
	]
};

export default SINGAPORE_SLING;
