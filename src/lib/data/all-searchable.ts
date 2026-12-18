import { allCocktails } from './all-cocktails';
import { allRecipes } from './all-recipes';
import { allPaths } from './all-paths';
import { allCollections } from './all-collections';
import { allParties } from './all-parties';
import { allBartenders } from './all-bartenders';
import { menuConfig } from './menu-config';
import { getIngredientDisplayName } from '$lib/utils/ingredients';
import { isCocktailSlot } from '$lib/types/party';
import { collectionCocktails } from '$lib/utils/collections';
import { fuzzyScore, fuzzyTarget, tokenize } from '$lib/utils/fuzzy';

export type SearchableType =
	'cocktail' | 'recipe' | 'path' | 'collection' | 'party' | 'bartender' | 'menu' | 'page';

export interface SearchableItem {
	type: SearchableType;
	typeLabel: string;
	title: string;
	description?: string;
	href: string;
	imagePath?: string;
	keywords?: string[];
}

function cocktailItems(): SearchableItem[] {
	return allCocktails.map((c) => {
		const tagLabels = c.tags?.map((t) => t.label) ?? [];
		const ingredientNames =
			c.ingredients?.map((i) => (typeof i === 'string' ? i : getIngredientDisplayName(i))) ?? [];
		const keywords = [c.subtitle, ...tagLabels, ...ingredientNames, c.method].filter(
			(k): k is string => Boolean(k)
		);
		return {
			type: 'cocktail',
			typeLabel: 'Cocktail',
			title: c.title,
			description: c.description,
			href: `/cocktails/${c.slug}`,
			imagePath: c.thumbnailImagePath || c.imagePath,
			keywords
		};
	});
}

function recipeItems(): SearchableItem[] {
	return allRecipes.map((r) => ({
		type: 'recipe',
		typeLabel: 'Recipe',
		title: r.name,
		description: r.description,
		href: `/recipes/${r.slug}`,
		imagePath: r.thumbnailImagePath || r.imagePath,
		keywords: r.ingredients
	}));
}

function pathItems(): SearchableItem[] {
	return allPaths.map((p) => ({
		type: 'path',
		typeLabel: 'Path',
		title: p.title,
		description: p.description,
		href: `/paths/${p.slug}`,
		imagePath: p.imagePath,
		keywords: [p.subtitle, ...p.cocktails.map((c) => c.title)].filter((k): k is string =>
			Boolean(k)
		)
	}));
}

function collectionItems(): SearchableItem[] {
	return allCollections.map((l) => ({
		type: 'collection',
		typeLabel: 'Collection',
		title: l.title,
		description: l.description,
		href: `/collections/${l.slug}`,
		keywords: [
			...(l.groups ?? []).map((g) => g.heading),
			...collectionCocktails(l).map((c) => c.title)
		]
	}));
}

function partyItems(): SearchableItem[] {
	return allParties.map((p) => ({
		type: 'party',
		typeLabel: 'Party',
		title: p.name,
		description: p.description,
		href: `/parties/${p.slug}`,
		keywords: p.schedule.filter(isCocktailSlot).map((s) => s.cocktail.title)
	}));
}

function bartenderItems(): SearchableItem[] {
	return allBartenders.map((b) => ({
		type: 'bartender',
		typeLabel: 'Bartender',
		title: b.name,
		description: b.description,
		href: `/bartenders/${b.slug}`,
		imagePath: b.imageUrl
	}));
}

function menuItems(): SearchableItem[] {
	return Object.entries(menuConfig).map(([slug, config]) => ({
		type: 'menu',
		typeLabel: 'Menu',
		title: config.title,
		description: config.subtitle,
		href: `/menu/${slug}`,
		keywords: config.categories.flatMap((cat) => [cat.title, ...cat.cocktails.map((c) => c.title)])
	}));
}

function pageItems(): SearchableItem[] {
	return [
		{
			type: 'page',
			typeLabel: 'Page',
			title: 'Home',
			description: 'The Krauss Haus home page',
			href: '/'
		},
		{
			type: 'page',
			typeLabel: 'Page',
			title: 'All Cocktails',
			description: 'Browse every cocktail we make',
			href: '/cocktails'
		},
		{
			type: 'page',
			typeLabel: 'Page',
			title: 'Recipes',
			description: 'Syrups, infusions, and other house recipes',
			href: '/recipes'
		},
		{
			type: 'page',
			typeLabel: 'Page',
			title: 'Cocktail Paths',
			description: 'Discover cocktails through guided paths',
			href: '/paths'
		},
		{
			type: 'page',
			typeLabel: 'Page',
			title: 'Cocktail Collections',
			description: 'Handpicked sets of cocktails that belong together',
			href: '/collections'
		},
		{
			type: 'page',
			typeLabel: 'Page',
			title: 'Parties',
			description: 'Past and upcoming cocktail parties',
			href: '/parties'
		},
		{
			type: 'page',
			typeLabel: 'Page',
			title: 'Bartenders',
			description: 'Bartenders and bars whose drinks inspire the menu',
			href: '/bartenders'
		},
		{
			type: 'page',
			typeLabel: 'Page',
			title: 'Ingredients',
			description: 'Browse all ingredients used across the menu',
			href: '/ingredients'
		},
		{
			type: 'page',
			typeLabel: 'Page',
			title: 'Spirit Dilution Calculator',
			description: 'Calculate dilution and ABV for batched spirits',
			href: '/spirit-dilution-calculator',
			keywords: ['abv', 'proof', 'calculator', 'dilution']
		},
		{
			type: 'page',
			typeLabel: 'Page',
			title: 'Batch Calculator',
			description: 'Scale any cocktail for a crowd or the freezer',
			href: '/batch-calculator',
			keywords: ['batch', 'scale', 'party', 'freezer', 'calculator', 'large format']
		}
	];
}

export const allSearchable: SearchableItem[] = [
	...pageItems(),
	...menuItems(),
	...pathItems(),
	...collectionItems(),
	...cocktailItems(),
	...recipeItems(),
	...partyItems(),
	...bartenderItems()
];

const searchIndex = allSearchable.map((item) => ({
	item,
	target: fuzzyTarget(item.title, [item.description, ...(item.keywords ?? [])])
}));

const typeRank: Record<SearchableType, number> = {
	cocktail: 0,
	menu: 1,
	path: 2,
	collection: 3,
	recipe: 4,
	bartender: 5,
	party: 6,
	page: 7
};

export interface SearchResult {
	item: SearchableItem;
	score: number;
}

export function searchAll(query: string, limit = 40): SearchResult[] {
	const tokens = tokenize(query);
	if (tokens.length === 0) return [];

	const results: SearchResult[] = [];
	for (const { item, target } of searchIndex) {
		const score = fuzzyScore(tokens, target);
		if (score > 0) results.push({ item, score });
	}

	results.sort((a, b) => {
		if (b.score !== a.score) return b.score - a.score;
		const typeDiff = typeRank[a.item.type] - typeRank[b.item.type];
		if (typeDiff !== 0) return typeDiff;
		return a.item.title.localeCompare(b.item.title);
	});

	return results.slice(0, limit);
}
