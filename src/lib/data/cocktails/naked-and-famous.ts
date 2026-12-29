import { CocktailMethod } from '$lib/enums/methods';
import { ServedIn } from '$lib/enums/served-in';
import type { Cocktail } from '$lib/types/cocktails';
import { Ingredients } from '../all-ingredients';
import { Tags } from '../all-tags';
import { Ice } from '$lib/enums/ice';

const NAKED_AND_FAMOUS: Cocktail = {
	title: 'Naked and Famous',
	description: 'Mezcal, yellow chartreuse, aperol, lime.',
	imagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/cocktails/full-webp/naked-and-famous.webp',
	thumbnailImagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/cocktails/thumbnail-webp/naked-and-famous.webp',
	slug: 'naked-and-famous',
	method: CocktailMethod.Shaken,
	servedIn: ServedIn.CoupeGlass,
	ice: Ice.None,
	hasStraw: false,
	ingredients: [
		{
			amount: '.75oz',
			ingredient: Ingredients.BaseSpirits.DEL_MAGUY_VIDA
		},
		{
			amount: '.75oz',
			ingredient: Ingredients.Liqueurs.YELLOW_CHARTREUSE
		},
		{
			amount: '.75oz',
			ingredient: Ingredients.Liqueurs.APEROL
		},
		{
			amount: '.75oz',
			ingredient: Ingredients.Citrus.LIME
		}
	],
	notes:
		'Created by Joaquín Simó at Death & Co in New York, as an equal-parts riff on the Last Word that swaps in mezcal and Aperol.',
	tags: [
		Tags.BaseAlcohol.MEZCAL,
		Tags.FlavorProfile.CITRUS,
		Tags.FlavorProfile.HERBAL,
		Tags.AlcoholLevel.LOW,
		Tags.Technique.SHAKEN,
		Tags.Style.SOUR,
		Tags.Origin.MODERN,
		Tags.ServedIn.COUPE_GLASS
	]
};

export default NAKED_AND_FAMOUS;
