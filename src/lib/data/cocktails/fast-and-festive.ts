import { CocktailMethod } from '$lib/enums/methods';
import { ServedIn } from '$lib/enums/served-in';
import type { Cocktail } from '$lib/types/cocktails';
import { Ingredients } from '../all-ingredients';
import { Tags } from '../all-tags';
import { Ice } from '$lib/enums/ice';
import AARON_KRAUSS from '$lib/data/bartenders/aaron-krauss';

const FAST_AND_FESTIVE: Cocktail = {
	title: 'Fast and Festive',
	description:
		'Spiced rum, overproof jamaican rum, cognac, orange, cranberry cordial, lemon, lime, orgeat, tiki bitters, mint.',
	imagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/cocktails/full-webp/fast-and-festive.webp',
	thumbnailImagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/cocktails/thumbnail-webp/fast-and-festive.webp',
	slug: 'fast-and-festive',
	createdBy: AARON_KRAUSS,
	method: CocktailMethod.FlashBlended,
	servedIn: ServedIn.TikiMug,
	ice: Ice.Crushed,
	hasStraw: true,
	servings: 2,
	ingredients: [
		{
			amount: '2oz',
			ingredient: Ingredients.BaseSpirits.KRAKEN_BLACK_SPICED
		},
		{
			amount: '1oz',
			ingredient: Ingredients.BaseSpirits.SMITH_AND_CROSS
		},
		{
			amount: '1oz',
			ingredient: Ingredients.BaseSpirits.ST_REMY_VSOP
		},
		{
			amount: '2oz',
			ingredient: Ingredients.Citrus.ORANGE
		},
		{
			amount: '1oz',
			ingredient: Ingredients.Other.CRANBERRY_CORDIAL
		},
		{
			amount: '1oz',
			ingredient: Ingredients.Citrus.LEMON
		},
		{
			amount: '.5oz',
			ingredient: Ingredients.Citrus.LIME
		},
		{
			amount: '1oz',
			ingredient: Ingredients.Syrups.ORGEAT
		},
		{
			amount: '2 dashes',
			ingredient: Ingredients.Bitters.TIKI
		},
		{
			label: 'Garnish: Mint sprig',
			ingredient: Ingredients.HerbsAndSpices.MINT
		}
	],
	notes: "Served in the 28oz Santa's Supercharged Sleigh tiki mug by Derek Yaniger from Tiki Farm.",
	tags: [
		Tags.BaseAlcohol.RUM,
		Tags.BaseAlcohol.BRANDY,
		Tags.Origin.ORIGINAL,
		Tags.FlavorProfile.FRUITY,
		Tags.FlavorProfile.CITRUS,
		Tags.FlavorProfile.SPICED,
		Tags.Technique.FLASH_BLENDED,
		Tags.Style.TIKI,
		Tags.ServedIn.TIKI_MUG,
		Tags.ServedIn.EXCLUSIVE_DRINKWARE,
		Tags.PrepTime.COMPLEX_PREP
	]
};

export default FAST_AND_FESTIVE;
