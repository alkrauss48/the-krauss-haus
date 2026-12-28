import { describe, it, expect } from 'vitest';
import { readTableView, writeTableView, type TableView } from './table-view';

const DEFAULT_VIEW: TableView = { sort: null, direction: 'asc', costUnit: 'cocktail' };

describe('table view query params', () => {
	it.each<[TableView, string]>([
		[DEFAULT_VIEW, ''],
		[{ sort: 'abv', direction: 'asc', costUnit: 'cocktail' }, 'sort=abv'],
		[{ sort: 'volume', direction: 'desc', costUnit: 'cocktail' }, 'sort=volume&order=desc'],
		[{ sort: 'cost', direction: 'desc', costUnit: 'oz' }, 'sort=cost&order=desc&cost=oz'],
		[{ sort: null, direction: 'asc', costUnit: 'oz' }, 'cost=oz']
	])('round-trips %o as "%s"', (view, query) => {
		const params = new URLSearchParams();
		writeTableView(params, view);
		expect(params.toString()).toBe(query);
		expect(readTableView(params)).toEqual(view);
	});

	it('clears what no longer applies and leaves other params alone', () => {
		const params = new URLSearchParams('search=rum&sort=cost&order=desc&cost=oz');
		writeTableView(params, DEFAULT_VIEW);
		expect(params.toString()).toBe('search=rum');
	});

	it('falls back to the defaults for values it does not recognize', () => {
		expect(readTableView(new URLSearchParams('sort=name&order=desc&cost=gallon'))).toEqual(
			DEFAULT_VIEW
		);
	});
});
