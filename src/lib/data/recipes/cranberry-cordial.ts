import type { Recipe } from '$lib/types/recipes';

const CRANBERRY_CORDIAL: Recipe = {
	name: 'Cranberry Cordial',
	slug: 'cranberry-cordial',
	description: 'Fresh cranberry cordial, lightly sweetened and tart.',
	imagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/recipes/full-webp/cranberry-cordial.webp',
	thumbnailImagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/recipes/thumbnail-webp/cranberry-cordial.webp',
	ingredients: [
		'12oz package of cranberries',
		'2C water',
		'200g granulated sugar',
		'1 pinch of salt'
	],
	instructions:
		'Combine all ingredients in a saucepan. Heat over medium heat, stirring occasionally, until simmering. Simmer for 5 minutes. Remove from heat, and let cool. Press and strain out cranberries.',
	notes: 'Recipe makes about 2 cups.'
};

export default CRANBERRY_CORDIAL;
