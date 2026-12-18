import type { Recipe } from '$lib/types/recipes';

const PASSIONFRUIT_SYRUP: Recipe = {
	name: 'Passionfruit Syrup',
	slug: 'passionfruit-syrup',
	description: 'Made from passionfruit for a tart, tropical sweetness.',
	imagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/recipes/full-webp/passionfruit-syrup.webp',
	thumbnailImagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/recipes/thumbnail-webp/passionfruit-syrup.webp',
	ingredients: ['1 part (by weight) passionfruit puree', '2 parts (by volume) rich simple syrup'],
	instructions: 'Combine passionfruit puree and rich simple syrup (see recipe).'
};

export default PASSIONFRUIT_SYRUP;
