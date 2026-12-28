/** How the cocktails table is sorted and priced, and how that is kept in the query string. */
export const SORT_KEYS = ['abv', 'shots', 'volume', 'cost'] as const;
export type SortKey = (typeof SORT_KEYS)[number];
export type SortDirection = 'asc' | 'desc';
export type CostUnit = 'cocktail' | 'oz';

export interface TableView {
	sort: SortKey | null;
	direction: SortDirection;
	costUnit: CostUnit;
}

/** Anything missing or unrecognized falls back to its default. */
export function readTableView(params: URLSearchParams): TableView {
	const sort = SORT_KEYS.find((key) => key === params.get('sort')) ?? null;
	return {
		sort,
		direction: sort && params.get('order') === 'desc' ? 'desc' : 'asc',
		costUnit: params.get('cost') === 'oz' ? 'oz' : 'cocktail'
	};
}

/** Defaults are left out, so an untouched table keeps a clean URL. */
export function writeTableView(params: URLSearchParams, view: TableView): void {
	setOrDelete(params, 'sort', view.sort);
	setOrDelete(params, 'order', view.sort && view.direction === 'desc' ? 'desc' : null);
	setOrDelete(params, 'cost', view.costUnit === 'oz' ? 'oz' : null);
}

function setOrDelete(params: URLSearchParams, key: string, value: string | null): void {
	if (value) {
		params.set(key, value);
	} else {
		params.delete(key);
	}
}
