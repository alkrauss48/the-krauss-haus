import type { Recipe } from '$lib/types/recipes';

const CITRON_VODKA: Recipe = {
	name: 'Citron Vodka',
	slug: 'citron-vodka',
	description: 'Vodka infused with lemon peel.',
	imagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/recipes/full-webp/citron-vodka.webp',
	thumbnailImagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/recipes/thumbnail-webp/citron-vodka.webp',
	ingredients: ['8oz 40% ABV Vodka', 'Peels of 1 lemon'],
	instructions:
		'Add ingredients to a mason jar and let infuse for 48-72 hours, swirling a few times a day. Strain.'
};

export default CITRON_VODKA;
