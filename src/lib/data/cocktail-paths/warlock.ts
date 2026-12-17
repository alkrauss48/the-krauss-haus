import type { CocktailPath } from '$lib/types/cocktail-path';
import DEMERARA_DRY_FLOAT from '../cocktails/demerara-dry-float';
import NORWEGIAN_PARALYSIS from '../cocktails/norwegian-paralysis';
import SATURN from '../cocktails/saturn';
import THREE_DOTS_AND_A_DASH from '../cocktails/three-dots-and-a-dash';
import ZOMBIE from '../cocktails/zombie';

export const WARLOCK: CocktailPath = {
	title: 'Warlock',
	subtitle: 'Exotic. Potent. Otherworldly.',
	slug: 'warlock',
	imagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/paths/warlock.jpeg',
	description:
		'Unusual ingredients, technical builds, and escalating power. This path opens with approachable tropical intrigue, veers into unfamiliar spirit territory, then descends through honeyed multi-rum depth and a passion fruit rum sour with a side of danger before something truly legendary, overproof and all, claims the final word.',
	cocktails: [SATURN, NORWEGIAN_PARALYSIS, THREE_DOTS_AND_A_DASH, DEMERARA_DRY_FLOAT, ZOMBIE]
};
