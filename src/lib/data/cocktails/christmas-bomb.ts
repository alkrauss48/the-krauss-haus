import { CocktailMethod } from '$lib/enums/methods';
import { ServedIn } from '$lib/enums/served-in';
import type { Cocktail } from '$lib/types/cocktails';
import { Ingredients } from '../all-ingredients';
import { Tags } from '../all-tags';
import { Ice } from '$lib/enums/ice';
import AARON_KRAUSS from '$lib/data/bartenders/aaron-krauss';

const CHRISTMAS_BOMB: Cocktail = {
	title: 'Christmas Bomb',
	description: 'Shiner Cheer, Goldschläger, homemade eggnog.',
	imagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/cocktails/full-webp/christmas-bomb.webp',
	thumbnailImagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/cocktails/thumbnail-webp/christmas-bomb.webp',
	slug: 'christmas-bomb',
	createdBy: AARON_KRAUSS,
	method: CocktailMethod.Built,
	servedIn: ServedIn.PintGlass,
	ice: Ice.None,
	hasStraw: false,
	ingredients: [
		{
			amount: '4oz',
			ingredient: Ingredients.BeerAndWine.SHINER_CHEER
		},
		{
			amount: '.5oz',
			ingredient: Ingredients.Liqueurs.GOLDSCHLAGER
		},
		{
			amount: '.5oz',
			ingredient: Ingredients.Liqueurs.EGGNOG
		}
	],
	notes:
		'Pour the eggnog and Goldschläger together in a shot glass. Pour into the beer and drink before it curdles.',
	tags: [
		Tags.BaseAlcohol.BEER,
		Tags.Origin.ORIGINAL,
		Tags.FlavorProfile.BUBBLY,
		Tags.FlavorProfile.CREAMY,
		Tags.FlavorProfile.SPICED,
		Tags.Technique.BUILT,
		Tags.AlcoholLevel.LOW,
		Tags.ServedIn.PINT_GLASS,
		Tags.PrepTime.COMPLEX_PREP
	]
};

export default CHRISTMAS_BOMB;
