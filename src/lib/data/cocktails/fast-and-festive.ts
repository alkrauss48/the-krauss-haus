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
		'Homemade eggnog, spiced rum, peppermint vodka, crème de cacao, allspice dram, chocolate bitters, sea salt.',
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
	servings: 3,
	ingredients: [
		{
			amount: '8oz',
			ingredient: Ingredients.Liqueurs.EGGNOG
		},
		{
			amount: '2oz',
			ingredient: Ingredients.BaseSpirits.KRAKEN_BLACK_SPICED
		},
		{
			amount: '1oz',
			ingredient: Ingredients.BaseSpirits.PEPPERMINT_VODKA
		},
		{
			amount: '1oz',
			ingredient: Ingredients.Liqueurs.CREME_DE_CACAO
		},
		{
			amount: '.25oz',
			ingredient: Ingredients.Liqueurs.ALLSPICE_DRAM
		},
		{
			amount: '4 dashes',
			ingredient: Ingredients.Bitters.XOCOLATL
		},
		{
			label: 'Small pinch of sea salt',
			ingredient: Ingredients.Other.SALT
		},
		{
			label: 'Garnish: Mint sprig',
			ingredient: Ingredients.HerbsAndSpices.MINT
		},
		{
			label: 'Garnish: Freshly grated nutmeg',
			ingredient: Ingredients.HerbsAndSpices.NUTMEG
		},
		'Garnish: Candy cane'
	],
	notes: "Served in the 28oz Santa's Supercharged Sleigh tiki mug by Derek Yaniger from Tiki Farm.",
	tags: [
		Tags.BaseAlcohol.RUM,
		Tags.BaseAlcohol.VODKA,
		Tags.Origin.ORIGINAL,
		Tags.FlavorProfile.CREAMY,
		Tags.FlavorProfile.SPICED,
		Tags.FlavorProfile.DECADENT,
		Tags.Technique.FLASH_BLENDED,
		Tags.Style.TIKI,
		Tags.ServedIn.TIKI_MUG,
		Tags.ServedIn.EXCLUSIVE_DRINKWARE,
		Tags.PrepTime.COMPLEX_PREP
	]
};

export default FAST_AND_FESTIVE;
