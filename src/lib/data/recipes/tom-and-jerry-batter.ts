import type { Recipe } from '$lib/types/recipes';

const TOM_AND_JERRY_BATTER: Recipe = {
	name: 'Tom & Jerry Batter',
	slug: 'tom-and-jerry-batter',
	description: 'A batter made with egg and sugar for a rich, creamy flavor.',
	imagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/recipes/full-webp/tom-and-jerry-batter.webp',
	thumbnailImagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/recipes/thumbnail-webp/tom-and-jerry-batter.webp',
	ingredients: ['6 eggs', '1lb powdered sugar'],
	instructions:
		'Separate eggs. Beat egg yolks, gradually adding sugar, until thick & creamy. Beat egg whites and until stiff peaks form. Combine yolks and beat until light and creamy.',
	notes: 'You can freeze the batter and scoop it straight from the freezer.'
};

export default TOM_AND_JERRY_BATTER;
