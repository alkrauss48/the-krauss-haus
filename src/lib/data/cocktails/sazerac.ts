import { CocktailMethod } from '$lib/enums/methods';
import { ServedIn } from '$lib/enums/served-in';
import type { Cocktail } from '$lib/types/cocktails';
import { Ingredients } from '../all-ingredients';
import { Tags } from '../all-tags';
import { Ice } from '$lib/enums/ice';

const SAZERAC: Cocktail = {
	title: 'Sazerac',
	description: "Rye whiskey, cognac, absinthe, peychaud's bitters, demerara syrup, lemon twist.",
	imagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/cocktails/full-webp/sazerac.webp',
	thumbnailImagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/cocktails/thumbnail-webp/sazerac.webp',
	slug: 'sazerac',
	method: CocktailMethod.Stirred,
	servedIn: ServedIn.SingleRocksGlass,
	ice: Ice.None,
	hasStraw: false,
	ingredients: [
		{
			amount: '1.5oz',
			ingredient: Ingredients.BaseSpirits.RITTENHOUSE
		},
		{
			amount: '.5oz',
			ingredient: Ingredients.BaseSpirits.ST_REMY_VSOP
		},
		{
			amount: '1 dash',
			label: 'Absinthe rinse',
			ingredient: Ingredients.BaseSpirits.ABSINTHE
		},
		{
			amount: '4 dashes',
			ingredient: Ingredients.Bitters.PEYCHAUDS
		},
		{
			amount: '1 dash',
			ingredient: Ingredients.Bitters.ANGOSTURA
		},
		{
			amount: '.25oz',
			ingredient: Ingredients.Syrups.DEMERARA_SYRUP
		},
		{
			label: 'Garnish: Lemon twist',
			ingredient: Ingredients.Citrus.LEMON_GARNISH
		}
	],
	notes:
		"Popularized (if not invented) in 19th-century New Orleans by Antoine Peychaud (1803–1883), the Creole apothecary behind Peychaud's Bitters. It was originally made with French cognac before rye whiskey became the standard.",
	tags: [
		Tags.BaseAlcohol.WHISKEY,
		Tags.BaseAlcohol.BRANDY,
		Tags.FlavorProfile.HERBAL,
		Tags.Technique.STIRRED,
		Tags.Style.SPIRIT_FORWARD,
		Tags.Origin.CLASSIC,
		Tags.ServedIn.SINGLE_ROCKS_GLASS,
		Tags.ServedIn.EXCLUSIVE_DRINKWARE
	]
};

export default SAZERAC;
