import { CocktailMethod } from '$lib/enums/methods';
import { ServedIn } from '$lib/enums/served-in';
import type { Cocktail } from '$lib/types/cocktails';
import { Ingredients } from '../all-ingredients';
import { Tags } from '../all-tags';
import { Ice } from '$lib/enums/ice';

const MARTINI: Cocktail = {
	title: 'Martini',
	description: 'Gin, dry vermouth, orange bitters, olives.',
	imagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/cocktails/full-webp/martini.webp',
	thumbnailImagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/cocktails/thumbnail-webp/martini.webp',
	slug: 'martini',
	method: CocktailMethod.Stirred,
	servedIn: ServedIn.NickAndNoraGlass,
	ice: Ice.None,
	hasStraw: false,
	ingredients: [
		{
			amount: '2oz',
			ingredient: Ingredients.BaseSpirits.TANQUERAY
		},
		{
			amount: '1oz',
			ingredient: Ingredients.BeerAndWine.DOLIN_VERMOUTH_DRY
		},
		{
			amount: '2 dashes',
			ingredient: Ingredients.Bitters.ORANGE
		},
		'Garnish: 3 Olives'
	],
	variations: [
		{
			name: '5:1',
			ingredients: [
				{
					label: 'Increase gin to 2.5oz.',
					ingredient: Ingredients.BaseSpirits.TANQUERAY
				},
				{
					label: 'Reduce dry vermouth to .5oz.',
					ingredient: Ingredients.BeerAndWine.DOLIN_VERMOUTH_DRY
				}
			],
			images: []
		},
		{
			name: 'Dirty',
			ingredients: ['Add .5oz of olive brine.'],
			images: []
		}
	],
	tags: [
		Tags.BaseAlcohol.GIN,
		Tags.BaseAlcohol.WINE,
		Tags.FlavorProfile.DRY,
		Tags.AlcoholLevel.HIGH,
		Tags.Technique.STIRRED,
		Tags.Style.SPIRIT_FORWARD,
		Tags.Origin.CLASSIC,
		Tags.ServedIn.NICK_AND_NORA_GLASS
	]
};

export default MARTINI;
