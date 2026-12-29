import { CocktailMethod } from '$lib/enums/methods';
import { ServedIn } from '$lib/enums/served-in';
import type { Cocktail } from '$lib/types/cocktails';
import { Ingredients } from '../all-ingredients';
import { Tags } from '../all-tags';
import { Ice } from '$lib/enums/ice';

const JUNGLE_BIRD: Cocktail = {
	title: 'Jungle Bird',
	description: 'Dark rum, campari, pineapple, lime, demarara syrup, grapefruit bitters.',
	imagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/cocktails/full-webp/jungle-bird.webp',
	thumbnailImagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/cocktails/thumbnail-webp/jungle-bird.webp',
	slug: 'jungle-bird',
	method: CocktailMethod.Shaken,
	servedIn: ServedIn.DoubleRocksGlass,
	ice: Ice.LargeCube,
	hasStraw: false,
	ingredients: [
		{
			amount: '1.5oz',
			ingredient: Ingredients.BaseSpirits.APPLETON_ESTATE_SIGNATURE
		},
		{
			amount: '.75oz',
			ingredient: Ingredients.Liqueurs.CAMPARI
		},
		{
			amount: '1.5oz',
			ingredient: Ingredients.Citrus.PINEAPPLE
		},
		{
			amount: '.5oz',
			ingredient: Ingredients.Citrus.LIME
		},
		{
			amount: '.5oz',
			ingredient: Ingredients.Syrups.DEMERARA_SYRUP
		},
		{
			amount: '1 dash',
			ingredient: Ingredients.Bitters.GRAPEFRUIT
		},
		{
			label: 'Garnish: Pineapple wedge',
			ingredient: Ingredients.Citrus.PINEAPPLE_GARNISH
		}
	],
	variations: [
		{
			name: '+Funk',
			ingredients: [
				{
					label: 'Add .25oz of Wray and Nephew Overproof Jamaican Rum.',
					ingredient: Ingredients.BaseSpirits.WRAY_AND_NEPHEW
				}
			],
			images: []
		}
	],
	notes:
		'Created in 1978 at the Aviary Bar in the Kuala Lumpur Hilton. Once a kitschy hotel-bar oddity, it has since been elevated into a modern tiki standard.',
	tags: [
		Tags.BaseAlcohol.RUM,
		Tags.FlavorProfile.BITTER,
		Tags.FlavorProfile.FRUITY,
		Tags.Technique.SHAKEN,
		Tags.Style.TIKI,
		Tags.FlavorProfile.CITRUS,
		Tags.Origin.CLASSIC,
		Tags.ServedIn.DOUBLE_ROCKS_GLASS
	]
};

export default JUNGLE_BIRD;
