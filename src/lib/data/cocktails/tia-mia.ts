import { CocktailMethod } from '$lib/enums/methods';
import { ServedIn } from '$lib/enums/served-in';
import type { Cocktail } from '$lib/types/cocktails';
import { Ingredients } from '../all-ingredients';
import { Tags } from '../all-tags';
import { Ice } from '$lib/enums/ice';

const TIA_MIA: Cocktail = {
	title: 'Tia Mia',
	description: 'Mezcal, jamaican rum, dry curaçao, orgeat, lime.',
	imagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/cocktails/full-webp/tia-mia.webp',
	thumbnailImagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/cocktails/thumbnail-webp/tia-mia.webp',
	slug: 'tia-mia',
	method: CocktailMethod.Shaken,
	servedIn: ServedIn.DoubleRocksGlass,
	ice: Ice.Crushed,
	hasStraw: true,
	ingredients: [
		{
			amount: '1oz',
			ingredient: Ingredients.BaseSpirits.DEL_MAGUY_VIDA
		},
		{
			amount: '1oz',
			ingredient: Ingredients.BaseSpirits.APPLETON_ESTATE_SIGNATURE
		},
		{
			amount: '.5oz',
			ingredient: Ingredients.Liqueurs.DRY_CURACAO
		},
		{
			amount: '.5oz',
			ingredient: Ingredients.Syrups.ORGEAT
		},
		{
			amount: '.75oz',
			ingredient: Ingredients.Citrus.LIME
		},
		{
			label: 'Garnish: Mint spring',
			ingredient: Ingredients.HerbsAndSpices.MINT
		},
		{
			label: 'Garnish: Lime wheel',
			ingredient: Ingredients.Citrus.LIME_GARNISH
		}
	],
	variations: [
		{
			name: 'Chili',
			ingredients: [
				{
					label: 'Add 1 dash smoked chili bitters.',
					ingredient: Ingredients.Bitters.CHILI
				}
			],
			images: []
		}
	],
	notes:
		"Created by Ivy Mix, co-owner of the Brooklyn agave bar Leyenda. A mezcal-driven riff on the Mai Tai, it's a cornerstone of the modern agave-tiki movement.",
	tags: [
		Tags.BaseAlcohol.MEZCAL,
		Tags.BaseAlcohol.RUM,
		Tags.FlavorProfile.CITRUS,
		Tags.Technique.SHAKEN,
		Tags.Origin.MODERN,
		Tags.AlcoholLevel.HIGH,
		Tags.ServedIn.DOUBLE_ROCKS_GLASS
	]
};

export default TIA_MIA;
