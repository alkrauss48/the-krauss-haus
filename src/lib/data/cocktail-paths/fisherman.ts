import type { CocktailPath } from '$lib/types/cocktail-path';
import CAIPIRINHA from '../cocktails/caipirinha';
import DARK_N_STORMY from '../cocktails/dark-n-stormy';
import MICHELADA from '../cocktails/michelada';
import SEA_LEGS from '../cocktails/sea-legs';
import SPAGHETT from '../cocktails/spaghett';

export const FISHERMAN: CocktailPath = {
	title: 'Fisherman',
	subtitle: 'Breezy. Refreshing. Shoreline-ready.',
	slug: 'fisherman',
	imagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/paths/fisherman.jpeg',
	description:
		'Kick off your shoes and unwind by the water. This path starts with a low-ABV bitter-beer cooler, drifts into muddled cachaça simplicity, rolls in with dark rum and spicy ginger beer, cracks open a savory, chili-spiked beer on ice, and finishes with a smoky-briny scotch-and-mezcal sour that tastes of the sea itself.',
	cocktails: [SPAGHETT, CAIPIRINHA, DARK_N_STORMY, MICHELADA, SEA_LEGS]
};
