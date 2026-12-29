/**
 * The table's search box decides what text it matches on — title, description and variant
 * text — and orders results by how well they match, so it needs a rendered test. The
 * matching itself is covered by fuzzy.test.ts. Tag/ingredient logic is covered by filterLogic.test.ts.
 */
import { describe, it, expect, vi, afterEach } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { render, screen, fireEvent } from '@testing-library/svelte';
import { readable } from 'svelte/store';
import { tick } from 'svelte';
import type { Cocktail } from '$lib/types/cocktails';
import { CocktailMethod } from '$lib/enums/methods';
import { Ingredients } from '$lib/data/all-ingredients';
import { Tags } from '$lib/data/all-tags';
import { displayPrefs } from '$lib/stores/displayPrefs';

vi.mock('$app/navigation', () => ({ goto: vi.fn() }));
vi.mock('$app/stores', () => ({
	page: readable({ url: new URL('https://x.test/cocktails') })
}));

import CocktailsTable from './CocktailsTable.svelte';

const MAI_TAI: Cocktail = {
	title: 'Mai Tai',
	description: 'Aged rum, orgeat, lime and orange curaçao.',
	imagePath: 'mai-tai.webp',
	thumbnailImagePath: 'mai-tai-thumb.webp',
	slug: 'mai-tai',
	method: CocktailMethod.Shaken,
	variations: [
		{
			name: 'Royal Hawaiian',
			images: [],
			ingredients: [{ amount: '1oz', ingredient: { title: 'Pineapple Juice', slug: 'pineapple' } }]
		}
	]
};

const NEGRONI: Cocktail = {
	title: 'Negroni',
	description: 'Gin, Campari and sweet vermouth.',
	imagePath: 'negroni.webp',
	thumbnailImagePath: 'negroni-thumb.webp',
	slug: 'negroni',
	method: CocktailMethod.Stirred
};

const COCKTAILS = [MAI_TAI, NEGRONI];

function renderTable(props = {}) {
	return render(CocktailsTable, { cocktails: COCKTAILS, showFilters: false, ...props });
}

async function search(term: string) {
	const input = screen.getByLabelText('Search Cocktails') as HTMLInputElement;
	await fireEvent.input(input, { target: { value: term } });
}

function visibleTitles(): string[] {
	return screen
		.getAllByRole('heading', { level: 3 })
		.map((h) => h.textContent?.trim() ?? '')
		.filter(Boolean);
}

describe('CocktailsTable', () => {
	it('lists every cocktail before any search', () => {
		renderTable();
		expect(visibleTitles()).toEqual(['Mai Tai', 'Negroni']);
		expect(screen.getByText('2 cocktails total')).toBeInTheDocument();
	});

	it('filters by title, case-insensitively', async () => {
		renderTable();
		await search('negro');
		expect(visibleTitles()).toEqual(['Negroni']);
	});

	it('filters by description, so an ingredient in the blurb still finds the drink', async () => {
		renderTable();
		await search('campari');
		expect(visibleTitles()).toEqual(['Negroni']);
	});

	it('finds a cocktail by the name of one of its variants', async () => {
		renderTable();
		await search('royal hawaiian');
		expect(visibleTitles()).toEqual(['Mai Tai']);
	});

	it('finds a cocktail by an ingredient that only appears in a variant', async () => {
		renderTable();
		await search('pineapple');
		expect(visibleTitles()).toEqual(['Mai Tai']);
	});

	it('forgives misspelled and abbreviated searches', async () => {
		renderTable();
		await search('ngroni');
		expect(visibleTitles()).toEqual(['Negroni']);
		await search('mtai');
		expect(visibleTitles()).toEqual(['Mai Tai']);
		await search('campri');
		expect(visibleTitles()).toEqual(['Negroni']);
	});

	it('puts title matches ahead of drinks that only mention the term', async () => {
		const ginMaiTai = { ...MAI_TAI, title: 'Gin Mai Tai', slug: 'gin-mai-tai' };
		render(CocktailsTable, { cocktails: [NEGRONI, ginMaiTai], showFilters: false });
		await search('gin');
		expect(visibleTitles()).toEqual(['Gin Mai Tai', 'Negroni']);
	});

	it('shows an empty state naming the search term when nothing matches', async () => {
		renderTable();
		await search('absinthe');
		expect(screen.queryAllByRole('heading', { level: 3 })).toHaveLength(0);
		expect(screen.getByText(/No cocktails found/)).toBeInTheDocument();
		// Named in both the results count and the empty state.
		expect(screen.getAllByText(/absinthe/).length).toBeGreaterThan(0);
	});

	it('reports how many of the total are showing', async () => {
		renderTable();
		await search('negroni');
		expect(screen.getByText(/Showing 1 of 2 cocktails/)).toBeInTheDocument();
	});

	it('applies a search term supplied by the URL on first render', () => {
		renderTable({ initialSearchTerm: 'negroni' });
		expect(visibleTitles()).toEqual(['Negroni']);
	});

	it('ignores the search box entirely when search is disabled', () => {
		renderTable({ showSearch: false, initialSearchTerm: 'nothing-matches-this' });
		expect(visibleTitles()).toEqual(['Mai Tai', 'Negroni']);
	});

	it('filters by tags and ingredients together', () => {
		const lime = [{ ingredient: Ingredients.Citrus.LIME }];
		const tags = [Tags.Style.TIKI];
		const props = {
			cocktails: [
				{ ...NEGRONI, title: 'Both', slug: 'both', tags, ingredients: lime },
				{ ...NEGRONI, title: 'Tag only', slug: 'tag-only', tags },
				{ ...NEGRONI, title: 'Lime only', slug: 'lime-only', ingredients: lime },
				NEGRONI
			],
			initialSelectedTags: tags,
			initialSelectedIngredients: [Ingredients.Citrus.LIME]
		};

		// Filter categories in the sidebar are headings too, so look at the table's links
		const titles = () =>
			screen.getAllByRole('link').map((link) => link.querySelector('h3')?.textContent);

		const { unmount } = render(CocktailsTable, props);
		expect(titles()).toEqual(['Both']);
		unmount();

		render(CocktailsTable, { ...props, initialLogicMode: 'OR' });
		expect(titles()).toEqual(['Both', 'Tag only', 'Lime only']);
	});

	it('closes the filter sidebar from a button that shows the live result count', async () => {
		renderTable({ showFilters: true });
		await fireEvent.click(screen.getByRole('button', { name: /^Filters/ }));

		const showButton = screen.getByRole('button', { name: 'Show 2 cocktails' });
		const sidebar = showButton.closest('.fixed');
		expect(sidebar).toHaveClass('translate-x-0');

		await search('negroni');
		expect(screen.getByRole('button', { name: 'Show 1 cocktail' })).toBeInTheDocument();

		await search('absinthe');
		await fireEvent.click(screen.getByRole('button', { name: 'No matches' }));
		expect(sidebar).toHaveClass('translate-x-full');
	});

	it('holds the page still while the filter sidebar is open', async () => {
		document.body.style.overflow = 'auto';
		const { unmount } = renderTable({ showFilters: true });
		const filtersButton = screen.getByRole('button', { name: /^Filters/ });

		await fireEvent.click(filtersButton);
		expect(document.documentElement.style.overflow).toBe('hidden');
		expect(document.body.style.overflow).toBe('hidden');

		await fireEvent.click(screen.getByRole('button', { name: 'Close filters' }));
		expect(document.documentElement.style.overflow).toBe('');
		expect(document.body.style.overflow).toBe('auto');

		// Leaving the page with the sidebar open must not strand the page unscrollable
		await fireEvent.click(filtersButton);
		unmount();
		expect(document.body.style.overflow).toBe('auto');
		document.body.style.overflow = '';
	});

	it('hides the cost column until cost mode is on', () => {
		renderTable();
		expect(screen.queryByRole('button', { name: /Cost/ })).not.toBeInTheDocument();
	});

	describe('sorting by the drink metrics', () => {
		// 2.25oz of mix, about 42% before dilution
		const STRONG: Cocktail = {
			...NEGRONI,
			title: 'Strong',
			slug: 'strong',
			ingredients: [
				{ amount: '2oz', ingredient: Ingredients.BaseSpirits.PROBITAS },
				{ amount: '.25oz', ingredient: Ingredients.Syrups.RICH_SIMPLE_SYRUP }
			]
		};
		// 4oz of mix, about 12% before dilution
		const MILD: Cocktail = {
			...MAI_TAI,
			title: 'Mild',
			slug: 'mild',
			variations: undefined,
			ingredients: [
				{ amount: '1oz', ingredient: Ingredients.BaseSpirits.PROBITAS },
				{ amount: '3oz', ingredient: Ingredients.Citrus.LIME }
			]
		};
		// No ingredients, so nothing to measure
		const UNKNOWN = MAI_TAI;

		function renderMetricTable() {
			return render(CocktailsTable, { cocktails: [UNKNOWN, STRONG, MILD], showFilters: false });
		}

		afterEach(() => {
			displayPrefs.set('alcohol', false);
			displayPrefs.set('volume', false);
			displayPrefs.set('cost', false);
		});

		it('offers no metric sort until a metric is switched on', () => {
			renderMetricTable();
			expect(screen.queryByRole('button', { name: /^ABV/ })).not.toBeInTheDocument();
			expect(screen.queryByLabelText('Sort by')).not.toBeInTheDocument();
		});

		it('sorts by ABV from a column header, keeping unmeasurable drinks last both ways', async () => {
			displayPrefs.set('alcohol', true);
			renderMetricTable();
			expect(visibleTitles()).toEqual(['Mai Tai', 'Strong', 'Mild']);

			const header = screen.getByRole('button', { name: /^ABV/ });
			await fireEvent.click(header);
			expect(visibleTitles()).toEqual(['Mild', 'Strong', 'Mai Tai']);

			await fireEvent.click(header);
			expect(visibleTitles()).toEqual(['Strong', 'Mild', 'Mai Tai']);
		});

		it('sorts from the compact sort control used on narrow screens', async () => {
			displayPrefs.set('volume', true);
			renderMetricTable();

			await fireEvent.change(screen.getByLabelText('Sort by'), { target: { value: 'volume' } });
			expect(visibleTitles()).toEqual(['Strong', 'Mild', 'Mai Tai']);

			await fireEvent.click(screen.getByRole('button', { name: /^Lowest first/ }));
			expect(visibleTitles()).toEqual(['Mild', 'Strong', 'Mai Tai']);

			await fireEvent.change(screen.getByLabelText('Sort by'), { target: { value: '' } });
			expect(visibleTitles()).toEqual(['Mai Tai', 'Strong', 'Mild']);
		});

		it('offers cost per oz as its own sort, as the narrow sort control has no unit toggle', async () => {
			displayPrefs.set('cost', true);
			renderMetricTable();
			const menu = screen.getByLabelText('Sort by') as HTMLSelectElement;

			await fireEvent.change(menu, { target: { value: 'cost-oz' } });
			expect(screen.getAllByText('/oz').length).toBeGreaterThan(0);
			expect(screen.getByRole('button', { name: 'oz' })).toHaveAttribute('aria-pressed', 'true');

			await fireEvent.change(menu, { target: { value: '' } });
			expect(screen.queryAllByText('/oz')).toHaveLength(0);
		});

		it('only offers the metrics that are switched on', () => {
			displayPrefs.set('volume', true);
			renderMetricTable();
			const options = Array.from(
				(screen.getByLabelText('Sort by') as HTMLSelectElement).options
			).map((option) => option.textContent?.trim());
			expect(options).toEqual(['Default', 'Volume']);
		});

		it('drops a sort on a metric once that metric is switched off', async () => {
			displayPrefs.set('alcohol', true);
			displayPrefs.set('volume', true);
			renderMetricTable();
			await fireEvent.click(screen.getByRole('button', { name: /^Shots/ }));
			expect(visibleTitles()).toEqual(['Mild', 'Strong', 'Mai Tai']);

			displayPrefs.set('alcohol', false);
			await tick();
			expect(visibleTitles()).toEqual(['Mai Tai', 'Strong', 'Mild']);
		});

		it('starts from the sort and cost unit supplied by the URL', () => {
			displayPrefs.set('volume', true);
			displayPrefs.set('cost', true);
			render(CocktailsTable, {
				cocktails: [UNKNOWN, STRONG, MILD],
				initialSort: 'volume',
				initialSortDirection: 'desc',
				initialCostUnit: 'oz'
			});
			expect(visibleTitles()).toEqual(['Mild', 'Strong', 'Mai Tai']);
			expect(screen.getByRole('button', { name: 'oz' })).toHaveAttribute('aria-pressed', 'true');
		});

		it('keeps the sort, cost unit and search together in the URL', async () => {
			window.history.replaceState({}, '', '/cocktails');
			displayPrefs.set('cost', true);
			renderMetricTable();

			const header = screen.getByRole('button', { name: /^Cost/ });
			await fireEvent.click(header);
			expect(window.location.search).toBe('?sort=cost');
			await fireEvent.click(header);
			expect(window.location.search).toBe('?sort=cost&order=desc');
			await fireEvent.click(screen.getByRole('button', { name: 'oz' }));
			expect(window.location.search).toBe('?sort=cost&order=desc&cost=oz');
			await search('strong');
			expect(window.location.search).toBe('?search=strong&sort=cost&order=desc&cost=oz');

			await fireEvent.change(screen.getByLabelText('Sort by'), { target: { value: 'cost-oz' } });
			expect(window.location.search).toBe('?search=strong&sort=cost&cost=oz');
			await fireEvent.change(screen.getByLabelText('Sort by'), { target: { value: '' } });
			expect(window.location.search).toBe('?search=strong');
		});

		it('leaves the URL alone when embedded without a search box', async () => {
			window.history.replaceState({}, '', '/bartenders/eddie');
			displayPrefs.set('cost', true);
			render(CocktailsTable, { cocktails: COCKTAILS, showSearch: false, showFilters: false });
			await fireEvent.click(screen.getByRole('button', { name: /^Cost/ }));
			expect(window.location.search).toBe('');
		});
	});
});
