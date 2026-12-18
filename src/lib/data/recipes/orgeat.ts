import type { Recipe } from '$lib/types/recipes';

const ORGEAT: Recipe = {
	name: 'Orgeat',
	slug: 'orgeat',
	description: 'An almond-flavored syrup with notes of rose and orange blossom water.',
	imagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/recipes/full-webp/orgeat.webp',
	thumbnailImagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/recipes/thumbnail-webp/orgeat.webp',
	ingredients: [
		'2 cups unsweetened oat milk',
		'3 cups granulated sugar',
		'1/2 tsp rose water',
		'1 tsp orange blossom water',
		'1.5 oz amaretto'
	],
	instructions:
		'Combine oatmilk and sugar in a saucepan. Heat over medium heat, stirring occasionally, until sugar dissolves. Remove from heat, and add remaining ingredients.',
	notes: 'Recipe makes about 3.5 cups.'
};

export default ORGEAT;
