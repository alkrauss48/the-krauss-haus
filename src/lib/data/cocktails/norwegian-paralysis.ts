import { CocktailMethod } from '$lib/enums/methods';
import { ServedIn } from '$lib/enums/served-in';
import type { Cocktail } from '$lib/types/cocktails';
import { Ingredients } from '../all-ingredients';
import { Tags } from '../all-tags';
import { Ice } from '$lib/enums/ice';

const NORWEIGAN_PARALYSIS: Cocktail = {
	title: 'Norwegian Paralysis',
	description: 'Aquavit, orange, pineapple, lemon, demarara syrup, orgeat.',
	imagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/cocktails/full-webp/norwegian-paralysis.webp',
	thumbnailImagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/cocktails/thumbnail-webp/norwegian-paralysis.webp',
	slug: 'norwegian-paralysis',
	method: CocktailMethod.Shaken,
	servedIn: ServedIn.HighballGlass,
	ice: Ice.Crushed,
	hasStraw: true,
	ingredients: [
		{
			amount: '1.5oz',
			ingredient: Ingredients.BaseSpirits.AQUAVIT
		},
		{
			amount: '1.5oz',
			ingredient: Ingredients.Citrus.ORANGE
		},
		{
			amount: '1.5oz',
			ingredient: Ingredients.Citrus.PINEAPPLE
		},
		{
			amount: '.5oz',
			ingredient: Ingredients.Citrus.LEMON
		},
		{
			amount: '.25oz',
			ingredient: Ingredients.Syrups.DEMERARA_SYRUP
		},
		{
			amount: '.25oz',
			ingredient: Ingredients.Syrups.ORGEAT
		},
		{
			label: 'Garnish: Lemon wedge',
			ingredient: Ingredients.Citrus.LEMON_GARNISH
		}
	],
	notes:
		"Created by Martin Cate, owner of Smuggler's Cove in San Francisco and author of Smuggler's Cove: Exotic Cocktails, Rum, and the Cult of Tiki.",
	tags: [
		Tags.FlavorProfile.CITRUS,
		Tags.AlcoholLevel.LOW,
		Tags.Technique.SHAKEN,
		Tags.Style.TIKI,
		Tags.ServedIn.HIGHBALL_GLASS,
		Tags.PrepTime.COMPLEX_PREP
	]
};

export default NORWEIGAN_PARALYSIS;
