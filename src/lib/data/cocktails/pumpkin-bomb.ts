import { CocktailMethod } from '$lib/enums/methods';
import { ServedIn } from '$lib/enums/served-in';
import type { Cocktail } from '$lib/types/cocktails';
import { Ingredients } from '../all-ingredients';
import { Tags } from '../all-tags';
import { Ice } from '$lib/enums/ice';
import AARON_KRAUSS from '$lib/data/bartenders/aaron-krauss';

const PUMPKIN_BOMB: Cocktail = {
	title: 'Pumpkin Bomb',
	description: 'Pumpkin ale, spiced rum, heavy cream.',
	imagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/cocktails/full-webp/pumpkin-bomb.webp',
	thumbnailImagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/cocktails/thumbnail-webp/pumpkin-bomb.webp',
	slug: 'pumpkin-bomb',
	createdBy: AARON_KRAUSS,
	method: CocktailMethod.Built,
	servedIn: ServedIn.PintGlass,
	ice: Ice.None,
	hasStraw: false,
	ingredients: [
		{
			amount: '4oz',
			ingredient: Ingredients.BeerAndWine.PUMPKIN_ALE
		},
		{
			amount: '.5oz',
			ingredient: Ingredients.Other.HEAVY_CREAM
		},
		{
			amount: '.5oz',
			ingredient: Ingredients.BaseSpirits.KRAKEN_BLACK_SPICED
		}
	],
	notes:
		'Pour the cream and rum together in a shot glass. Pour into the beer and drink before it curdles.',
	tags: [
		Tags.BaseAlcohol.BEER,
		Tags.BaseAlcohol.RUM,
		Tags.Origin.ORIGINAL,
		Tags.FlavorProfile.BUBBLY,
		Tags.FlavorProfile.CREAMY,
		Tags.FlavorProfile.SPICED,
		Tags.Technique.BUILT,
		Tags.AlcoholLevel.LOW,
		Tags.ServedIn.PINT_GLASS,
		Tags.PrepTime.SIMPLE_PREP
	]
};

export default PUMPKIN_BOMB;
