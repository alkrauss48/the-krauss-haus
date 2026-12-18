import type { Recipe } from '$lib/types/recipes';

const CARAMEL_VODKA: Recipe = {
	name: 'Caramel Vodka',
	slug: 'caramel-vodka',
	description: 'Vodka infused with homemade caramel syrup for a sweet, rich flavor.',
	imagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/recipes/full-webp/caramel-vodka.webp',
	thumbnailImagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/recipes/thumbnail-webp/caramel-vodka.webp',
	ingredients: ['3oz 40% ABV Vodka', '1oz Caramel Syrup (see recipe)'],
	instructions: 'Mix ingredients together. Easy as that!',
	notes:
		'Because the caramel syrup has no fat, this infusion will maintain a nice, translucent color with no separation.'
};

export default CARAMEL_VODKA;
