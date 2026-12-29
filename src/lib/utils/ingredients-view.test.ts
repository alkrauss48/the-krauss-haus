import { describe, it, expect } from 'vitest';
import { visibleIngredientCategories as categories } from '$lib/data/all-ingredients';
import { IngredientType } from '$lib/enums/ingredientType';
import {
	filterIngredientCategories,
	readIngredientsView,
	toUrlKey,
	writeIngredientsView,
	type IngredientsView
} from './ingredients-view';

const labels = categories.map(({ label }) => label);
const limeMatches = filterIngredientCategories(categories, null, 'lime').map(({ label }) => label);

function write(view: IngredientsView, initial = ''): URLSearchParams {
	const params = new URLSearchParams(initial);
	writeIngredientsView(params, view, categories);
	return params;
}

describe('ingredients view query params', () => {
	it('gives every category its own key', () => {
		expect(new Set(labels.map(toUrlKey)).size).toBe(labels.length);
	});

	it.each<[string, IngredientsView, string | null]>([
		['nothing open', { type: null, search: '', expanded: [] }, null],
		[
			'some open',
			{ type: null, search: '', expanded: labels.slice(0, 2) },
			labels.slice(0, 2).map(toUrlKey).join(',')
		],
		['everything open', { type: null, search: '', expanded: labels }, labels.map(toUrlKey).join()],
		['a search with every match open', { type: null, search: 'lime', expanded: limeMatches }, null],
		['a search with every match closed', { type: null, search: 'lime', expanded: [] }, ''],
		['a type tab', { type: IngredientType.NonAlcoholic, search: '', expanded: [] }, null],
		[
			'the homemade tab',
			{ type: 'homemade', search: '', expanded: [labels[0]] },
			toUrlKey(labels[0])
		]
	])('round-trips %s', (_, view, open) => {
		const params = write(view);
		expect(params.get('open')).toBe(open);
		expect(readIngredientsView(params, categories)).toEqual(view);
	});

	it('clears defaults and leaves other params alone', () => {
		const view = { type: null, search: '', expanded: [] };
		expect(write(view, 'ref=x&type=homemade&search=lime&open=').toString()).toBe('ref=x');
	});

	it('ignores values it does not recognize', () => {
		expect(readIngredientsView(new URLSearchParams('type=x&open=nope'), categories)).toEqual({
			type: null,
			search: '',
			expanded: []
		});
	});
});
