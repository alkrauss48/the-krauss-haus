import type { Recipe } from '$lib/types/recipes';

const GRENADINE: Recipe = {
	name: 'Grenadine',
	slug: 'grenadine',
	description: 'A pomegranate-based syrup with a deep red color and tart sweetness.',
	imagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/recipes/full-webp/grenadine.webp',
	thumbnailImagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/recipes/thumbnail-webp/grenadine.webp',
	ingredients: [
		'1 cup pomegranate juice',
		'1 cup granulated sugar',
		'1 oz pomegranate molasses',
		'1/2 tsp orange blossom water'
	],
	instructions:
		'Combine pomegranate juice and sugar in a saucepan. Heat over medium heat, stirring occasionally, until sugar dissolves. Remove from heat, add pomegranate molasses and orange blossom water.',
	notes: 'Recipe makes about 1.5 cups.'
};

export default GRENADINE;
