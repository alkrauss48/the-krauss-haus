import type { Recipe } from '$lib/types/recipes';

const HONEY_SYRUP: Recipe = {
	name: 'Honey Syrup',
	slug: 'honey-syrup',
	description: 'A blend of honey and water for a floral sweetness.',
	imagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/recipes/full-webp/honey-syrup.webp',
	thumbnailImagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/recipes/thumbnail-webp/honey-syrup.webp',
	ingredients: ['1 part (by volume) honey', '1 part (by volume) water'],
	instructions:
		'Combine honey and hot water in a jar or container. Stir until honey dissolves completely. Let cool and store in an airtight container in the refrigerator.',
	notes: 'Use raw honey for the best flavor.'
};

export default HONEY_SYRUP;
