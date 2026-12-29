import { CocktailMethod } from '$lib/enums/methods';
import { ServedIn } from '$lib/enums/served-in';
import type { Cocktail } from '$lib/types/cocktails';
import { Ingredients } from '../all-ingredients';
import { Tags } from '../all-tags';
import { Ice } from '$lib/enums/ice';
import DONN_THE_BEACHCOMBER from '$lib/data/bartenders/donn-beach';

const MISSIONARYS_DOWNFALL: Cocktail = {
	title: "Missionary's Downfall",
	description: 'Light rum, stone fruit liqueur, mint, pineapple, honey syrup, lime.',
	imagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/cocktails/full-webp/missionarys-downfall.webp',
	thumbnailImagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/cocktails/thumbnail-webp/missionarys-downfall.webp',
	slug: 'missionarys-downfall',
	createdBy: DONN_THE_BEACHCOMBER,
	method: CocktailMethod.Blended,
	servedIn: ServedIn.HighballGlass,
	ice: Ice.Crushed,
	hasStraw: true,
	volumeOz: 12,
	ingredients: [
		{
			amount: '1oz',
			ingredient: Ingredients.BaseSpirits.PLANTERAY_3_STARS
		},
		{
			amount: '.5oz',
			ingredient: Ingredients.Liqueurs.STONE_FRUIT_LIQUEUR
		},
		{
			label: '12 Large mint leaves',
			ingredient: Ingredients.HerbsAndSpices.MINT
		},
		{
			label: '56g (1/4 cup) Diced fresh pineapple',
			ingredient: Ingredients.Citrus.PINEAPPLE_GARNISH
		},
		{
			amount: '1oz',
			ingredient: Ingredients.Syrups.HONEY_SYRUP
		},
		{
			amount: '.5oz',
			ingredient: Ingredients.Citrus.LIME
		},
		{
			amount: '158g',
			label: '158g (3/4 cup) Crushed ice',
			ingredient: Ingredients.Other.ICE
		}
	],
	notes:
		'Makes ~12 oz. Heat the pineapple for 1-2 minutes (this deactivates the bromelain, which is what gives pineapple its "bite"). Blend all ingredients without ice, until mint is shredded. Add ice and blend just enough to make it all smooth.',
	tags: [
		Tags.BaseAlcohol.RUM,
		Tags.FlavorProfile.FRUITY,
		Tags.FlavorProfile.HERBAL,
		Tags.FlavorProfile.CITRUS,
		Tags.Technique.BLENDED,
		Tags.Temperature.FROZEN,
		Tags.Style.TIKI,
		Tags.Origin.CLASSIC,
		Tags.AlcoholLevel.LOW,
		Tags.ServedIn.HIGHBALL_GLASS,
		Tags.PrepTime.COMPLEX_PREP
	]
};

export default MISSIONARYS_DOWNFALL;
