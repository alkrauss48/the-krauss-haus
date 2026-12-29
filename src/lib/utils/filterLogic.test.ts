import { describe, it, expect } from 'vitest';
import { matchesFilters } from './filterLogic';
import type { Cocktail } from '$lib/types/cocktails';
import type { Tag, TagCategory } from '$lib/types/tags';
import type { Ingredient } from '$lib/types/ingredients';
import type { LogicMode } from '$lib/types/filters';

const CATEGORY: TagCategory = { label: 'Base Alcohol', color: '#000' };
const RUM: Tag = { label: 'Rum', order: 1, category: CATEGORY };
const GIN: Tag = { label: 'Gin', order: 2, category: CATEGORY };
const TIKI: Tag = { label: 'Tiki', order: 3, category: { label: 'Style', color: '#111' } };

const LIME: Ingredient = { title: 'Lime', slug: 'lime' };
const RUM_ING: Ingredient = { title: 'Rum', slug: 'rum' };
const GIN_ING: Ingredient = { title: 'Gin', slug: 'gin' };

const ALL_MODES: LogicMode[] = ['AND', 'OR', 'NOT AND', 'NOT OR'];

function cocktail(overrides: Partial<Cocktail> = {}): Cocktail {
	return {
		title: 'Test',
		description: '',
		imagePath: '',
		thumbnailImagePath: '',
		slug: 'test',
		...overrides
	};
}

describe('matchesFilters with tags', () => {
	const drink = cocktail({ tags: [RUM, TIKI] });

	it('matches everything when no tags are selected, in every mode', () => {
		for (const mode of ALL_MODES) {
			expect(matchesFilters(drink, [], [], mode)).toBe(true);
			expect(matchesFilters(cocktail(), [], [], mode)).toBe(true);
		}
	});

	describe('AND — match all', () => {
		it('includes a cocktail carrying every selected tag', () => {
			expect(matchesFilters(drink, [RUM, TIKI], [], 'AND')).toBe(true);
		});
		it('excludes a cocktail missing any selected tag', () => {
			expect(matchesFilters(drink, [RUM, GIN], [], 'AND')).toBe(false);
		});
	});

	describe('OR — match any', () => {
		it('includes a cocktail carrying at least one selected tag', () => {
			expect(matchesFilters(drink, [GIN, TIKI], [], 'OR')).toBe(true);
		});
		it('excludes a cocktail carrying none of them', () => {
			expect(matchesFilters(drink, [GIN], [], 'OR')).toBe(false);
		});
	});

	describe('NOT AND — exclude all', () => {
		it('excludes only cocktails carrying every selected tag', () => {
			expect(matchesFilters(drink, [RUM, TIKI], [], 'NOT AND')).toBe(false);
		});
		it('keeps a cocktail missing at least one selected tag', () => {
			expect(matchesFilters(drink, [RUM, GIN], [], 'NOT AND')).toBe(true);
		});
	});

	describe('NOT OR — exclude any', () => {
		it('excludes a cocktail carrying any selected tag', () => {
			expect(matchesFilters(drink, [RUM, GIN], [], 'NOT OR')).toBe(false);
		});
		it('keeps a cocktail carrying none of them', () => {
			expect(matchesFilters(drink, [GIN], [], 'NOT OR')).toBe(true);
		});
	});

	it('treats an untagged cocktail as matching nothing', () => {
		const untagged = cocktail();
		expect(matchesFilters(untagged, [RUM], [], 'AND')).toBe(false);
		expect(matchesFilters(untagged, [RUM], [], 'OR')).toBe(false);
		expect(matchesFilters(untagged, [RUM], [], 'NOT AND')).toBe(true);
		expect(matchesFilters(untagged, [RUM], [], 'NOT OR')).toBe(true);
	});

	it('compares tags by label, not object identity', () => {
		// Tag objects are re-exported through several modules; matching must survive a copy.
		const copy: Tag = { ...RUM };
		expect(matchesFilters(drink, [copy], [], 'OR')).toBe(true);
	});
});

describe('matchesFilters with ingredients', () => {
	const drink = cocktail({
		ingredients: [{ amount: '2oz', ingredient: RUM_ING }, { ingredient: LIME }]
	});

	it('matches everything when no ingredients are selected, in every mode', () => {
		for (const mode of ALL_MODES) {
			expect(matchesFilters(drink, [], [], mode)).toBe(true);
		}
	});

	it('applies AND / OR / NOT AND / NOT OR the same way tags do', () => {
		expect(matchesFilters(drink, [], [RUM_ING, LIME], 'AND')).toBe(true);
		expect(matchesFilters(drink, [], [RUM_ING, GIN_ING], 'AND')).toBe(false);

		expect(matchesFilters(drink, [], [GIN_ING, LIME], 'OR')).toBe(true);
		expect(matchesFilters(drink, [], [GIN_ING], 'OR')).toBe(false);

		expect(matchesFilters(drink, [], [RUM_ING, LIME], 'NOT AND')).toBe(false);
		expect(matchesFilters(drink, [], [RUM_ING, GIN_ING], 'NOT AND')).toBe(true);

		expect(matchesFilters(drink, [], [RUM_ING], 'NOT OR')).toBe(false);
		expect(matchesFilters(drink, [], [GIN_ING], 'NOT OR')).toBe(true);
	});

	it('matches on ingredients that only appear in a variant', () => {
		const withVariant = cocktail({
			ingredients: [{ ingredient: RUM_ING }],
			variations: [{ name: 'Gin version', images: [], ingredients: [{ ingredient: GIN_ING }] }]
		});
		expect(matchesFilters(withVariant, [], [GIN_ING], 'OR')).toBe(true);
		expect(matchesFilters(withVariant, [], [RUM_ING, GIN_ING], 'AND')).toBe(true);
		expect(matchesFilters(withVariant, [], [GIN_ING], 'NOT OR')).toBe(false);
	});

	it('ignores free-text ingredients, which carry no slug to match on', () => {
		const textOnly = cocktail({ ingredients: ['2oz aged rum', 'Garnish: mint'] });
		expect(matchesFilters(textOnly, [], [RUM_ING], 'OR')).toBe(false);
	});

	it('keeps a cocktail with no structured ingredients only under the NOT modes', () => {
		// Nothing to match means it cannot satisfy an include filter, but it also
		// cannot trip an exclude filter.
		const empty = cocktail({ ingredients: [] });
		expect(matchesFilters(empty, [], [RUM_ING], 'AND')).toBe(false);
		expect(matchesFilters(empty, [], [RUM_ING], 'OR')).toBe(false);
		expect(matchesFilters(empty, [], [RUM_ING], 'NOT AND')).toBe(true);
		expect(matchesFilters(empty, [], [RUM_ING], 'NOT OR')).toBe(true);
	});

	it('compares ingredients by slug, not object identity', () => {
		expect(matchesFilters(drink, [], [{ ...RUM_ING }], 'OR')).toBe(true);
	});
});

describe('matchesFilters with tags and ingredients together', () => {
	const drink = cocktail({ tags: [TIKI], ingredients: [{ ingredient: LIME }] });

	it.each<[LogicMode, boolean, boolean, boolean, boolean]>([
		// mode, both present, only the tag, only the ingredient, neither
		['AND', true, false, false, false],
		['OR', true, true, true, false],
		['NOT AND', false, true, true, true],
		['NOT OR', false, false, false, true]
	])('%s treats them as one pool', (mode, both, tagOnly, ingredientOnly, neither) => {
		expect(matchesFilters(drink, [TIKI], [LIME], mode)).toBe(both);
		expect(matchesFilters(drink, [TIKI], [GIN_ING], mode)).toBe(tagOnly);
		expect(matchesFilters(drink, [GIN], [LIME], mode)).toBe(ingredientOnly);
		expect(matchesFilters(drink, [GIN], [GIN_ING], mode)).toBe(neither);
	});
});
