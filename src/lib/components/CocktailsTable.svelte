<script lang="ts">
	import FilterSidebar from '$lib/components/FilterSidebar.svelte';
	import { fly } from 'svelte/transition';
	import { methodColors } from '$lib/enums/methods';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { toPathname } from '$lib/utils/paths';
	import { page } from '$app/stores';
	import { browser } from '$app/environment';
	import { allTagCategories } from '$lib/data/all-tags';
	import { allIngredientCategories } from '$lib/data/all-ingredients';
	import type { Cocktail } from '$lib/types/cocktails';
	import type { Tag } from '$lib/types/tags';
	import type { Ingredient } from '$lib/types/ingredients';
	import type { LogicMode } from '$lib/types/filters';
	import { matchesTagsLogic, matchesIngredientsLogic } from '$lib/utils/filterLogic';
	import { formatVariantIngredients } from '$lib/utils/ingredients';
	import { fuzzyScore, fuzzyTarget, tokenize } from '$lib/utils/fuzzy';
	import { getDisplayCost, getDisplayCostPerOz, formatCost } from '$lib/utils/cost';
	import { writeTableView } from '$lib/utils/table-view';
	import type { CostUnit, SortDirection, SortKey } from '$lib/utils/table-view';
	import { displayPrefs, showCost } from '$lib/stores/displayPrefs';
	import type { DisplayPref } from '$lib/stores/displayPrefs';
	import {
		formatAbv,
		formatPercent,
		formatShots,
		formatVolume,
		getCocktailStrength,
		roundShots
	} from '$lib/utils/strength';

	export let cocktails: Cocktail[];
	export let showSearch: boolean = true;
	export let showFilters: boolean = true;
	export let initialSearchTerm: string = '';
	export let initialSelectedTags: Tag[] = [];
	export let initialSelectedIngredients: Ingredient[] = [];
	export let initialLogicMode: LogicMode = 'AND';
	export let initialSort: SortKey | null = null;
	export let initialSortDirection: SortDirection = 'asc';
	export let initialCostUnit: CostUnit = 'cocktail';

	let searchTerm = initialSearchTerm;
	let selectedTags: Tag[] = initialSelectedTags;
	let selectedIngredients: Ingredient[] = initialSelectedIngredients;
	let logicMode: LogicMode = initialLogicMode;
	let isFilterSidebarOpen = false;

	interface MetricColumn {
		key: SortKey;
		label: string;
		/** The display preference that turns the column on. */
		pref: DisplayPref;
		/** Its grid track: wide enough for the header and its sort arrow on one line. */
		width: string;
		headerTone: string;
		cellTone: string;
	}

	const METRIC_COLUMNS: MetricColumn[] = [
		{
			key: 'abv',
			label: 'ABV',
			pref: 'alcohol',
			width: '4.5rem',
			headerTone: 'text-rose-700 hover:text-rose-900',
			cellTone: 'text-rose-700'
		},
		{
			key: 'shots',
			label: 'Shots',
			pref: 'alcohol',
			width: '5rem',
			headerTone: 'text-rose-700 hover:text-rose-900',
			cellTone: 'text-rose-700'
		},
		{
			key: 'volume',
			label: 'Volume',
			pref: 'volume',
			width: '5.5rem',
			headerTone: 'text-sky-700 hover:text-sky-900',
			cellTone: 'text-sky-700'
		},
		{
			key: 'cost',
			label: 'Cost',
			pref: 'cost',
			width: '6rem',
			headerTone: 'text-green-700 hover:text-green-900',
			cellTone: 'text-green-700'
		}
	];

	interface Metrics {
		/** Null when nothing measurable goes in, and then so are shots and volume. */
		abv: number | null;
		shots: number | null;
		volume: number | null;
		nonAlcoholic: boolean;
		/** A topper poured to taste: the volume is a floor and the ABV a ceiling. */
		topped: boolean;
	}

	function getMetrics(cocktail: Cocktail): Metrics {
		const strength = getCocktailStrength(cocktail);
		const measurable = strength.abv !== null;
		return {
			abv: strength.abv,
			shots: measurable ? strength.shots : null,
			volume: measurable ? strength.volumeOz : null,
			nonAlcoholic: strength.alcoholOz === 0 && strength.unknownAbv.length === 0,
			topped: strength.unmeasuredToppers.length > 0
		};
	}

	/** A metric as its column shows it: just the number, as the header names the unit. */
	function formatMetricCell(key: Exclude<SortKey, 'cost'>, metrics: Metrics): string {
		if (metrics.abv === null) return '—';
		switch (key) {
			case 'abv':
				return `${metrics.topped ? '≤' : ''}${formatPercent(metrics.abv)}`;
			case 'shots':
				return String(roundShots(metrics.shots!));
			case 'volume':
				return `${formatVolume(metrics.volume!)}${metrics.topped ? '+' : ''}`;
		}
	}

	let sortColumn: SortKey | null = initialSort;
	let sortDirection: SortDirection = initialSortDirection;
	let costUnit: CostUnit = initialCostUnit;

	function flipDirection(): void {
		sortDirection = sortDirection === 'asc' ? 'desc' : 'asc';
		updateViewURL();
	}

	function setCostUnit(unit: CostUnit): void {
		costUnit = unit;
		updateViewURL();
	}

	function toggleSort(key: SortKey): void {
		if (activeSort === key) {
			flipDirection();
		} else {
			sortColumn = key;
			sortDirection = 'asc';
			updateViewURL();
		}
	}

	/**
	 * The narrow-screen sort menu has no room for the cost unit toggle, so it offers cost per oz as
	 * a sort of its own; picking anything else shows cost per cocktail again.
	 */
	const COST_PER_OZ = 'cost-oz';

	function handleSortSelect(event: Event): void {
		const value = (event.currentTarget as HTMLSelectElement).value;
		costUnit = value === COST_PER_OZ ? 'oz' : 'cocktail';
		sortColumn = value === COST_PER_OZ ? 'cost' : value ? (value as SortKey) : null;
		sortDirection = 'asc';
		updateViewURL();
	}

	$: visibleColumns = METRIC_COLUMNS.filter((column) => $displayPrefs[column.pref]);
	$: hasMetrics = visibleColumns.length > 0;
	// Switching a metric off drops a sort on it.
	$: activeSort = visibleColumns.some((column) => column.key === sortColumn) ? sortColumn : null;
	$: sortMenuValue = activeSort === 'cost' && costUnit === 'oz' ? COST_PER_OZ : (activeSort ?? '');

	// Below md the metrics sit under each name, so only image and name (and method from sm) take
	// a column. From md each metric gets its own, and the description and method wait for lg to
	// make room.
	const gridCols =
		'grid-cols-[4rem_minmax(0,1fr)] sm:grid-cols-[4rem_minmax(0,1fr)_7rem] md:grid-cols-[var(--cols-md)] lg:grid-cols-[var(--cols-lg)] gap-4 items-center';
	$: metricTracks = visibleColumns.map((column) => column.width).join(' ');
	$: gridVars = hasMetrics
		? `--cols-md: 4rem minmax(0,1fr) ${metricTracks}; --cols-lg: 4rem minmax(0,2fr) minmax(0,3fr) 7rem ${metricTracks}`
		: '--cols-md: 4rem minmax(0,3fr) minmax(0,5fr) 7rem; --cols-lg: var(--cols-md)';
	$: descColClass = hasMetrics ? 'hidden lg:block' : 'hidden md:block';
	$: methodColClass = hasMetrics ? 'hidden sm:block md:hidden lg:block' : 'hidden sm:block';

	$: searchTargets = new Map(
		cocktails.map((cocktail) => [
			cocktail,
			fuzzyTarget(cocktail.title, [
				cocktail.description,
				...(cocktail.variations ?? []).flatMap((variant) => [
					variant.name,
					formatVariantIngredients(variant)
				])
			])
		])
	);
	$: searchTokens = showSearch ? tokenize(searchTerm) : [];

	// With a search term, the best matches lead; ties keep the order they were passed in.
	$: filteredCocktails = cocktails
		.map((cocktail) => ({
			cocktail,
			score: searchTokens.length ? fuzzyScore(searchTokens, searchTargets.get(cocktail)!) : 1
		}))
		.filter(({ cocktail, score }) => {
			const matchesTags = showFilters ? matchesTagsLogic(cocktail, selectedTags, logicMode) : true;
			const matchesIngredients = showFilters
				? matchesIngredientsLogic(cocktail, selectedIngredients, logicMode)
				: true;

			return score > 0 && matchesTags && matchesIngredients;
		})
		.sort((a, b) => b.score - a.score)
		.map(({ cocktail }) => cocktail);

	$: costFn = costUnit === 'oz' ? getDisplayCostPerOz : getDisplayCost;
	$: metrics = new Map(cocktails.map((cocktail) => [cocktail, getMetrics(cocktail)]));

	$: sortedCocktails = sortByMetric(filteredCocktails, activeSort, sortDirection, costFn, metrics);

	function sortByMetric(
		list: Cocktail[],
		key: SortKey | null,
		direction: SortDirection,
		cost: (cocktail: Cocktail) => number | null,
		byCocktail: Map<Cocktail, Metrics>
	): Cocktail[] {
		if (!key) return list;
		const value = (cocktail: Cocktail) =>
			key === 'cost' ? cost(cocktail) : (byCocktail.get(cocktail)?.[key] ?? null);
		const sign = direction === 'asc' ? 1 : -1;

		// Drinks we can't put a number on sink to the bottom whichever way the column runs; ties
		// keep the order they came in.
		return [...list].sort((a, b) => {
			const valueA = value(a);
			const valueB = value(b);
			if (valueA === null || valueB === null) {
				return (valueA === null ? 1 : 0) - (valueB === null ? 1 : 0);
			}
			return (valueA - valueB) * sign;
		});
	}

	function handleFiltersChanged(
		event: CustomEvent<{ tags: Tag[]; ingredients: Ingredient[] }>
	): void {
		selectedTags = event.detail.tags;
		selectedIngredients = event.detail.ingredients;
		updateURL();
	}

	function handleLogicModeChanged(event: CustomEvent<LogicMode>): void {
		logicMode = event.detail;
		updateURL();
	}

	function toggleFilterSidebar(): void {
		isFilterSidebarOpen = !isFilterSidebarOpen;
	}

	function getIngredientCategoryColor(ingredient: Ingredient): string {
		for (const category of allIngredientCategories) {
			for (const subcategory of category.subcategories) {
				if (subcategory.ingredients.some((ing) => ing.slug === ingredient.slug)) {
					return category.color;
				}
			}
		}
		return '#d97706';
	}

	function getLogicModeText(mode: LogicMode): string {
		switch (mode) {
			case 'AND':
				return '(Match All)';
			case 'OR':
				return '(Match Any)';
			case 'NOT AND':
				return '(Exclude All)';
			case 'NOT OR':
				return '(Exclude Any)';
			default:
				return '';
		}
	}

	function categoryToUrlKey(categoryLabel: string): string {
		return categoryLabel.toLowerCase().replace(/&/g, 'and').replace(/\s+/g, '-');
	}

	/**
	 * updateViewURL() changes the address bar behind SvelteKit's back, so $page.url can be out of
	 * date on these params: every URL update has to write them all again.
	 */
	function writeViewParams(url: URL): void {
		if (searchTerm.trim()) {
			url.searchParams.set('search', searchTerm.trim());
		} else {
			url.searchParams.delete('search');
		}

		writeTableView(url.searchParams, { sort: sortColumn, direction: sortDirection, costUnit });
	}

	function updateURL(): void {
		if (!showFilters) return;

		const url = new URL($page.url);

		writeViewParams(url);

		allTagCategories.forEach((category) => {
			const categoryKey = categoryToUrlKey(category.label);
			url.searchParams.delete(categoryKey);
		});

		allIngredientCategories.forEach((category) => {
			const categoryKey = categoryToUrlKey(category.label);
			url.searchParams.delete(`ingredient-${categoryKey}`);
		});

		if (logicMode === 'AND') {
			url.searchParams.delete('logic');
		} else {
			url.searchParams.set('logic', encodeURIComponent(logicMode));
		}

		const tagsByCategory: Record<string, Tag[]> = {};
		selectedTags.forEach((tag) => {
			const categoryLabel = tag.category.label;
			if (!tagsByCategory[categoryLabel]) {
				tagsByCategory[categoryLabel] = [];
			}
			tagsByCategory[categoryLabel].push(tag);
		});

		Object.entries(tagsByCategory).forEach(([categoryLabel, tags]) => {
			const categoryKey = categoryToUrlKey(categoryLabel);
			const tagLabels = tags.map((tag) => tag.label).join(',');
			url.searchParams.set(categoryKey, tagLabels);
		});

		const ingredientsByCategory: Record<string, Ingredient[]> = {};
		selectedIngredients.forEach((ingredient) => {
			for (const category of allIngredientCategories) {
				for (const subcategory of category.subcategories) {
					if (subcategory.ingredients.some((i) => i.slug === ingredient.slug)) {
						const categoryLabel = category.label;
						if (!ingredientsByCategory[categoryLabel]) {
							ingredientsByCategory[categoryLabel] = [];
						}
						ingredientsByCategory[categoryLabel].push(ingredient);
						break;
					}
				}
			}
		});

		Object.entries(ingredientsByCategory).forEach(([categoryLabel, ingredients]) => {
			const categoryKey = categoryToUrlKey(categoryLabel);
			const ingredientSlugs = ingredients.map((ingredient) => ingredient.slug).join(',');
			url.searchParams.set(`ingredient-${categoryKey}`, ingredientSlugs);
		});

		goto(resolve(toPathname(`${url.pathname}${url.search}`)), {
			replaceState: true,
			noScroll: true
		});
	}

	/** For changes that only rearrange what's loaded, so there's no navigation to run. */
	function updateViewURL(): void {
		if (!browser || !showSearch) return;

		const url = new URL($page.url);
		writeViewParams(url);

		const newUrl = `${url.pathname}${url.search}`;
		const currentState = window.history.state || {};
		window.history.replaceState(currentState, '', newUrl);
	}
</script>

{#if showSearch || showFilters}
	<!-- Search Bar and Filter Button -->
	<div class="mb-8" in:fly={{ y: 20, duration: 400, delay: 600 }}>
		<div class="max-w-4xl mx-auto">
			<div class="flex flex-col sm:flex-row gap-4 sm:items-end">
				{#if showSearch}
					<!-- Search Input -->
					<div class="flex-1">
						<label for="cocktail-search" class="block text-sm font-medium text-gray-700 mb-2">
							Search Cocktails
						</label>
						<div class="relative">
							<input
								id="cocktail-search"
								type="text"
								bind:value={searchTerm}
								on:input={updateViewURL}
								placeholder="Search by name or description..."
								class="w-full px-4 py-3 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white shadow-sm"
							/>
							<div class="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
								<svg
									class="h-5 w-5 text-gray-400"
									fill="none"
									stroke="currentColor"
									viewBox="0 0 24 24"
								>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
									/>
								</svg>
							</div>
						</div>
					</div>
				{/if}

				{#if showFilters}
					<!-- Filter Button -->
					<button
						on:click={toggleFilterSidebar}
						class="cursor-pointer px-6 py-3 bg-amber-600 hover:bg-amber-700 text-white font-medium rounded-lg transition-colors duration-200 flex items-center justify-center gap-2 relative sm:w-auto w-full"
						class:bg-amber-700={selectedTags.length > 0 || selectedIngredients.length > 0}
					>
						<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.707A1 1 0 013 7V4z"
							/>
						</svg>
						<span class="hidden sm:inline">Filters</span>
						<span class="sm:hidden">Filter Cocktails</span>
						{#if selectedTags.length > 0 || selectedIngredients.length > 0}
							<span
								class="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center"
							>
								{selectedTags.length + selectedIngredients.length}
							</span>
						{/if}
					</button>
				{/if}
			</div>
		</div>
	</div>
{/if}

{#if showFilters && (selectedTags.length > 0 || selectedIngredients.length > 0)}
	<!-- Active Filters Summary -->
	<div class="mb-6" in:fly={{ y: 20, duration: 400, delay: 700 }}>
		<div class="max-w-4xl mx-auto">
			<div class="bg-amber-50 border border-amber-200 rounded-lg p-4">
				<div class="flex items-center justify-between mb-2">
					<h4 class="text-sm font-medium text-gray-800">
						Active Filters
						<span class="text-xs text-gray-600 font-normal ml-1">
							{getLogicModeText(logicMode)}
						</span>
					</h4>
					<button
						on:click={() => {
							selectedTags = [];
							selectedIngredients = [];
							updateURL();
						}}
						class="text-xs text-red-600 hover:text-red-700 font-medium cursor-pointer"
					>
						Clear all
					</button>
				</div>
				<div class="flex flex-wrap gap-2">
					{#each selectedTags as tag (tag.label)}
						<button
							class="inline-flex items-center px-2 py-1 text-xs font-medium rounded-full text-white hover:opacity-80 transition-opacity cursor-pointer"
							style="background-color: {tag.category.color};"
							on:click={() => {
								selectedTags = selectedTags.filter((t) => t.label !== tag.label);
								updateURL();
							}}
						>
							{tag.label}
							<svg class="ml-1 w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
								<path
									fill-rule="evenodd"
									d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
									clip-rule="evenodd"
								/>
							</svg>
						</button>
					{/each}
					{#each selectedIngredients as ingredient (ingredient.slug)}
						{@const categoryColor = getIngredientCategoryColor(ingredient)}
						<button
							class="inline-flex items-center px-2 py-1 text-xs font-medium rounded-full text-white hover:opacity-80 transition-opacity cursor-pointer"
							style="background-color: {categoryColor};"
							on:click={() => {
								selectedIngredients = selectedIngredients.filter((i) => i.slug !== ingredient.slug);
								updateURL();
							}}
						>
							{ingredient.title}
							<svg class="ml-1 w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
								<path
									fill-rule="evenodd"
									d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
									clip-rule="evenodd"
								/>
							</svg>
						</button>
					{/each}
				</div>
			</div>
		</div>
	</div>
{/if}

{#if showFilters}
	<!-- Filter Sidebar -->
	<FilterSidebar
		{cocktails}
		{selectedTags}
		{selectedIngredients}
		{logicMode}
		resultCount={filteredCocktails.length}
		isOpen={isFilterSidebarOpen}
		on:filtersChanged={handleFiltersChanged}
		on:logicModeChanged={handleLogicModeChanged}
		on:toggleSidebar={toggleFilterSidebar}
	/>
{/if}

{#if showSearch || showFilters}
	<!-- Results Count -->
	<div class="mb-6 text-center text-gray-600" in:fly={{ y: 20, duration: 400, delay: 900 }}>
		{#if searchTerm || selectedTags.length > 0 || selectedIngredients.length > 0}
			Showing {filteredCocktails.length} of {cocktails.length} cocktails
			{#if searchTerm}
				matching "{searchTerm}"
			{/if}
			{#if selectedTags.length > 0 || selectedIngredients.length > 0}
				with selected filters
			{/if}
		{:else}
			{cocktails.length} cocktails total
		{/if}
	</div>
{/if}

{#snippet costUnitToggle()}
	<div
		class="inline-flex rounded-md border border-gray-300 divide-x divide-gray-300 overflow-hidden text-[10px] font-medium"
		role="group"
		aria-label="Cost unit"
	>
		<button
			type="button"
			class="px-1.5 py-0.5 whitespace-nowrap cursor-pointer transition-colors {costUnit ===
			'cocktail'
				? 'bg-green-700 text-white'
				: 'bg-white text-gray-600 hover:bg-gray-100'}"
			aria-pressed={costUnit === 'cocktail'}
			on:click={() => setCostUnit('cocktail')}
		>
			cocktail
		</button>
		<button
			type="button"
			class="px-1.5 py-0.5 whitespace-nowrap cursor-pointer transition-colors {costUnit === 'oz'
				? 'bg-green-700 text-white'
				: 'bg-white text-gray-600 hover:bg-gray-100'}"
			aria-pressed={costUnit === 'oz'}
			on:click={() => setCostUnit('oz')}
		>
			oz
		</button>
	</div>
{/snippet}

{#snippet costSuffix(cocktail: Cocktail)}
	{#if costUnit === 'oz'}
		<span class="text-xs text-gray-400">/oz</span>
	{:else if cocktail.servings}
		<span class="text-xs text-gray-400">/serving</span>
	{/if}
{/snippet}

<!-- Cocktails Table -->
<div
	class="bg-white rounded-lg shadow-lg overflow-hidden"
	style={gridVars}
	in:fly={{ y: 20, duration: 400, delay: 1000 }}
>
	{#if filteredCocktails.length === 0}
		<div class="p-12 text-center">
			<p class="text-gray-500 text-lg">
				No cocktails found
				{#if searchTerm && (selectedTags.length > 0 || selectedIngredients.length > 0)}
					matching "{searchTerm}" with selected filters
				{:else if searchTerm}
					matching "{searchTerm}"
				{:else if selectedTags.length > 0 || selectedIngredients.length > 0}
					with selected filters
				{/if}
			</p>
		</div>
	{:else}
		<!-- Table Header -->
		<div class="border-b border-gray-200 bg-gray-50 px-6 py-4">
			{#if hasMetrics}
				<!-- Below md there are no metric columns to click, so the header becomes a sort control -->
				<div class="md:hidden flex items-center gap-2 text-sm">
					<label for="cocktail-sort" class="font-semibold text-gray-700 mr-1">Sort by</label>
					<select
						id="cocktail-sort"
						value={sortMenuValue}
						on:change={handleSortSelect}
						class="h-8 min-w-0 rounded-md border border-gray-300 bg-white px-2 text-sm text-gray-700 focus:ring-2 focus:ring-amber-500 focus:border-transparent"
					>
						<option value="">Default</option>
						{#each visibleColumns as column (column.key)}
							<option value={column.key}>{column.label}</option>
							{#if column.key === 'cost'}
								<option value={COST_PER_OZ}>Cost per oz</option>
							{/if}
						{/each}
					</select>
					{#if activeSort}
						<button
							type="button"
							class="h-8 w-8 shrink-0 rounded-md border border-gray-300 bg-white text-base text-gray-700 cursor-pointer hover:bg-gray-100 transition-colors"
							aria-label={sortDirection === 'asc'
								? 'Lowest first: show highest first'
								: 'Highest first: show lowest first'}
							title={sortDirection === 'asc' ? 'Lowest first' : 'Highest first'}
							on:click={flipDirection}
						>
							{sortDirection === 'asc' ? '↑' : '↓'}
						</button>
					{/if}
				</div>
			{/if}
			<div class="{hasMetrics ? 'hidden md:grid' : 'grid'} {gridCols} font-semibold text-gray-700">
				<div>Image</div>
				<div>Name</div>
				<div class={descColClass}>Description</div>
				<div class={methodColClass}>Method</div>
				{#each visibleColumns as column (column.key)}
					<div class="hidden md:block">
						<button
							type="button"
							class="{column.headerTone} text-left whitespace-nowrap cursor-pointer transition-colors"
							on:click={() => toggleSort(column.key)}
						>
							{column.label}
							{#if activeSort === column.key}
								{sortDirection === 'asc' ? '↑' : '↓'}
							{:else}
								<span class="text-gray-400 font-normal">↕</span>
							{/if}
						</button>
						{#if column.key === 'cost'}
							<div class="mt-1">{@render costUnitToggle()}</div>
						{/if}
					</div>
				{/each}
			</div>
		</div>

		<!-- Table Body -->
		<div class="divide-y divide-gray-200">
			{#each sortedCocktails as cocktail (cocktail.slug)}
				{@const m = metrics.get(cocktail) ?? getMetrics(cocktail)}
				{@const cost = $showCost ? costFn(cocktail) : null}
				<a
					href={resolve(`/cocktails/${cocktail.slug}`)}
					class="block px-6 py-4 hover:bg-gray-50 cursor-pointer transition-colors duration-200 focus:bg-gray-50"
					class:pb-0={cocktail.variations && cocktail.variations.length > 0}
				>
					<div>
						<div class="grid {gridCols}">
							<!-- Image -->
							<div>
								<div
									class="w-16 h-16 bg-gradient-to-br from-amber-50 to-orange-50 rounded-lg overflow-hidden shadow-sm"
								>
									<img
										src={cocktail.thumbnailImagePath}
										alt={cocktail.title}
										loading="lazy"
										class="w-full h-full object-contain p-2"
									/>
								</div>
							</div>

							<!-- Name -->
							<div>
								<h3 class="font-semibold text-gray-800 text-lg">{cocktail.title}</h3>
								{#if hasMetrics}
									<!-- The metrics, for screens too narrow to give them columns -->
									<p class="md:hidden text-xs mt-2 flex flex-wrap gap-x-2">
										{#if $displayPrefs.alcohol && m.abv !== null}
											{#if m.nonAlcoholic}
												<span class="text-sky-700">Non-alcoholic</span>
											{:else}
												<span class="text-rose-700" class:font-semibold={activeSort === 'abv'}
													>{m.topped ? '≤' : ''}{formatAbv(m.abv)}</span
												>
												<span class="text-rose-700" class:font-semibold={activeSort === 'shots'}
													>{formatShots(m.shots ?? 0)}</span
												>
											{/if}
										{/if}
										{#if $displayPrefs.volume && m.volume !== null}
											<span class="text-sky-700" class:font-semibold={activeSort === 'volume'}
												>{formatVolume(m.volume)}{m.topped ? '+' : ''}{cocktail.servings
													? ' / serving'
													: ''}</span
											>
										{/if}
										{#if cost !== null}
											<span class="text-green-700" class:font-semibold={activeSort === 'cost'}
												>{formatCost(cost)}{@render costSuffix(cocktail)}</span
											>
										{/if}
									</p>
								{/if}
								<p class="text-gray-600 text-sm leading-relaxed mt-1 md:hidden mobile-line-clamp-2">
									{cocktail.description}
								</p>
							</div>

							<!-- Description -->
							<div class={descColClass}>
								<p class="text-gray-600 text-sm leading-relaxed line-clamp-2">
									{cocktail.description}
								</p>
							</div>

							<!-- Method -->
							<div class={methodColClass}>
								{#if cocktail.method}
									<span
										class="inline-block px-3 py-1 text-xs font-medium rounded-full text-gray-800"
										style="background-color: {methodColors[cocktail.method]};"
									>
										{cocktail.method.charAt(0).toUpperCase() + cocktail.method.slice(1)}
									</span>
								{:else}
									<span class="text-gray-400 text-sm">—</span>
								{/if}
							</div>

							<!-- Metrics -->
							{#each visibleColumns as column (column.key)}
								<div class="hidden md:block text-sm font-medium {column.cellTone}">
									{#if column.key === 'cost'}
										{cost !== null ? formatCost(cost) : '—'}
										{#if cost !== null}{@render costSuffix(cocktail)}{/if}
									{:else}
										{formatMetricCell(column.key, m)}
									{/if}
								</div>
							{/each}
						</div>

						<!-- Variants Sub-section -->
						{#if cocktail.variations && cocktail.variations.length > 0}
							<div
								class="mt-3 pt-3 pb-4 border-t border-gray-100 bg-gray-50/50 -mx-6 px-6 py-2 border-l-2 border-l-amber-200"
							>
								<div class="space-y-2">
									{#each cocktail.variations as variant, index (variant.name)}
										<div class="grid {gridCols}">
											<div>
												{#if index === 0}
													<span class="text-xs font-medium text-gray-400 uppercase tracking-wide"
														>Variants</span
													>
												{/if}
											</div>

											<div>
												<span class="text-sm font-medium text-gray-500">{variant.name}</span>
												{#if formatVariantIngredients(variant)}
													<p class="text-gray-400 italic text-xs leading-relaxed mt-0.5 md:hidden">
														{formatVariantIngredients(variant)}
													</p>
												{/if}
											</div>

											<div class={descColClass}>
												{#if formatVariantIngredients(variant)}
													<p class="text-gray-400 italic text-xs leading-relaxed">
														{formatVariantIngredients(variant)}
													</p>
												{:else}
													<p class="text-gray-400 italic text-xs">No ingredients listed</p>
												{/if}
											</div>

											<div class={methodColClass}></div>
											{#each visibleColumns as column (column.key)}
												<div class="hidden md:block"></div>
											{/each}
										</div>
									{/each}
								</div>
							</div>
						{/if}
					</div>
				</a>
			{/each}
		</div>
	{/if}
</div>

<style>
	.line-clamp-2 {
		display: -webkit-box;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}

	.mobile-line-clamp-2 {
		display: -webkit-box;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}

	@media (min-width: 768px) {
		.mobile-line-clamp-2 {
			display: none !important;
		}
	}
</style>
