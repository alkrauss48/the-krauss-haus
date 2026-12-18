import type { Recipe } from '$lib/types/recipes';

const HONEY_GINGER_SYRUP: Recipe = {
	name: 'Honey-Ginger Syrup',
	slug: 'honey-ginger-syrup',
	description: 'Honey syrup infused with fresh ginger for a spicy kick.',
	imagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/recipes/full-webp/honey-ginger-syrup.webp',
	thumbnailImagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/recipes/thumbnail-webp/honey-ginger-syrup.webp',
	ingredients: ['1/2 cup honey', '1/2 cup water', '4" x 1" x 1" stick of peeled, sliced ginger'],
	instructions:
		'Combine water and ginger in a saucepan. Heat over medium heat and simmer for 5 minutes to infuse the ginger flavor. Remove from heat, add honey, and stir until it dissolves. Pour everything into a mason jar and store in refrigerator for 12 hours. Remove ginger.',
	notes: 'Recipe makes 1 cup.'
};

export default HONEY_GINGER_SYRUP;
