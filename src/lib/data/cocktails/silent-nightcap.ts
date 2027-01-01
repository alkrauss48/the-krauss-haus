import { CocktailMethod } from '$lib/enums/methods';
import { ServedIn } from '$lib/enums/served-in';
import type { Cocktail } from '$lib/types/cocktails';
import { Ingredients } from '../all-ingredients';
import { Tags } from '../all-tags';
import { Ice } from '$lib/enums/ice';
import AARON_KRAUSS from '$lib/data/bartenders/aaron-krauss';

const SILENT_NIGHTCAP: Cocktail = {
	title: 'Silent Nightcap',
	description:
		'Homemade eggnog, spiced rum, crème de cacao, peppermint vodka, tiki and chocolate bitters, nutmeg.',
	imagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/cocktails/full-webp/silent-nightcap.webp',
	thumbnailImagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/cocktails/thumbnail-webp/silent-nightcap.webp',
	slug: 'silent-nightcap',
	createdBy: AARON_KRAUSS,
	method: CocktailMethod.Shaken,
	servedIn: ServedIn.CoupeGlass,
	ice: Ice.None,
	hasStraw: false,
	ingredients: [
		{
			amount: '2oz',
			ingredient: Ingredients.Liqueurs.EGGNOG
		},
		{
			amount: '.75oz',
			ingredient: Ingredients.BaseSpirits.KRAKEN_BLACK_SPICED
		},
		{
			amount: '.75oz',
			ingredient: Ingredients.Liqueurs.CREME_DE_CACAO
		},
		{
			amount: '.5oz',
			ingredient: Ingredients.BaseSpirits.PEPPERMINT_VODKA
		},
		{
			amount: '2 dashes',
			ingredient: Ingredients.Bitters.TIKI
		},
		{
			amount: '1 dash',
			ingredient: Ingredients.Bitters.XOCOLATL
		},
		{
			label: 'Garnish: Freshly grated nutmeg',
			ingredient: Ingredients.HerbsAndSpices.NUTMEG
		}
	],
	tags: [
		Tags.BaseAlcohol.RUM,
		Tags.BaseAlcohol.VODKA,
		Tags.Origin.ORIGINAL,
		Tags.FlavorProfile.CREAMY,
		Tags.FlavorProfile.SPICED,
		Tags.FlavorProfile.DECADENT,
		Tags.Technique.SHAKEN,
		Tags.ServedIn.COUPE_GLASS,
		Tags.PrepTime.COMPLEX_PREP
	]
};

export default SILENT_NIGHTCAP;
