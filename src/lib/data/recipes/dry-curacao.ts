import type { Recipe } from '$lib/types/recipes';

const DRY_CURACAO: Recipe = {
	name: 'Dry Curaçao',
	slug: 'dry-curacao',
	description: 'Bright, dry orange liqueur with subtle bitterness.',
	imagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/recipes/full-webp/dry-curacao.webp',
	thumbnailImagePath:
		'https://personal-k8s-main-space.nyc3.cdn.digitaloceanspaces.com/thekrausshaus.com/images/recipes/thumbnail-webp/dry-curacao.webp',
	ingredients: [
		'Peels from 4 navel oranges, unwaxed (no white pith)',
		'Peels from 1/2 lemon, unwaxed (no white pith)',
		'2"x1" grapefruit peel, unwaxed (no white pith)',
		'570mL 50% ABV Vodka',
		'250mL Brandy',
		'1/2 tsp coriander seeds, lightly crushed',
		'1/2 cinnamon stick',
		'150g Granulated Sugar',
		'50mL Water'
	],
	instructions:
		'Infuse orange, lemon, and grapefruit peels with vodka and brandy in a glass jar for 10 days. Add cinnamon stick and coriander seeds, and steep one more day. After the full 11 days, strain. Add the sugar and water to the strained infusion. Seal and shake vigorously. Let stand for 24–48 hours, shaking occasionally until all of the sugar has dissolved. Let rest at least 3 weeks, preferably 4 weeks.',
	notes:
		'Makes approximately 950 mL at ~40% ABV. Best after 3–4 weeks; continues to improve for 2–3 months.'
};

export default DRY_CURACAO;
