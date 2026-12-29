import { CocktailMethod } from '$lib/enums/methods';
import { ServedIn } from '$lib/enums/served-in';
import type { Cocktail } from '$lib/types/cocktails';
import { Ingredients } from '../all-ingredients';
import { Tags } from '../all-tags';
import { Ice } from '$lib/enums/ice';
import AARON_KRAUSS from '$lib/data/bartenders/aaron-krauss';

const LOGGY_CAB: Cocktail = {
	title: 'Loggy Cab',
	description: 'Gin, lime, simple syrup, soda water.',
	imagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/cocktails/full-webp/loggy-cab.webp',
	thumbnailImagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/cocktails/thumbnail-webp/loggy-cab.webp',
	slug: 'loggy-cab',
	createdBy: AARON_KRAUSS,
	method: CocktailMethod.Built,
	servedIn: ServedIn.HighballGlass,
	ice: Ice.SmallCubes,
	hasStraw: false,
	ingredients: [
		{
			amount: '2oz',
			ingredient: Ingredients.BaseSpirits.TANQUERAY
		},
		{
			amount: '.75oz',
			ingredient: Ingredients.Citrus.LIME
		},
		{
			amount: '.5oz',
			ingredient: Ingredients.Syrups.RICH_SIMPLE_SYRUP
		},
		{
			amount: '4oz',
			ingredient: Ingredients.Mixers.SODA_WATER
		},
		{
			label: 'Garnish: Lime wheel',
			ingredient: Ingredients.Citrus.LIME_GARNISH
		}
	],
	variations: [
		{
			name: 'Gimlet',
			ingredients: [
				{
					label: 'Classic cocktail. No soda water. Add 1 dash grapefruit bitters. Serve up.',
					ingredient: Ingredients.Bitters.GRAPEFRUIT
				}
			],
			images: []
		},
		{
			name: 'Tom Collins',
			ingredients: [
				{
					label: 'Classic cocktail. Swap out the lime for lemon.',
					ingredient: Ingredients.Citrus.LEMON
				}
			],
			images: []
		},
		{
			name: 'Gin Rickey',
			ingredients: ['Classic cocktail. No simple syrup'],
			images: []
		},
		{
			name: 'Cabin-style',
			ingredients: [
				{
					label: 'Swap syrup for 1T sugar.',
					ingredient: Ingredients.Other.SUGAR
				},
				{
					label: ' Use 3/4 - 1 lime, shake with shells. Dump all into glass.',
					ingredient: Ingredients.Citrus.LIME_GARNISH
				}
			],
			images: []
		}
	],
	tags: [
		Tags.BaseAlcohol.GIN,
		Tags.FlavorProfile.CITRUS,
		Tags.FlavorProfile.BUBBLY,
		Tags.Technique.BUILT,
		Tags.Style.HIGHBALL,
		Tags.Origin.ORIGINAL,
		Tags.ServedIn.HIGHBALL_GLASS,
		Tags.PrepTime.SIMPLE_PREP
	]
};

export default LOGGY_CAB;
