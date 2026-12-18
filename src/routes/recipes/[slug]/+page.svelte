<script lang="ts">
	import type { PageData } from './$types';
	import Breadcrumbs from '$lib/components/Breadcrumbs.svelte';
	import ScrollToTop from '$lib/components/ScrollToTop.svelte';
	import CopyLinkButton from '$lib/components/CopyLinkButton.svelte';
	import { resolve } from '$app/paths';
	import { fade, fly } from 'svelte/transition';

	export let data: PageData;
	$: ({ recipe } = data);
</script>

<svelte:head>
	<title>{recipe.name} Recipe - The Krauss Haus</title>
	<meta name="description" content={recipe.description || `Recipe for ${recipe.name}`} />
	<meta property="og:title" content="{recipe.name} Recipe - The Krauss Haus" />
	<meta property="og:description" content={recipe.description || `Recipe for ${recipe.name}`} />
	{#if recipe.imagePath}
		<meta property="og:image" content={recipe.imagePath} />
	{/if}
</svelte:head>

<main
	class="flex-1 p-6 bg-[#f8f9fa] overflow-y-auto"
	in:fly={{ y: 20, duration: 400, delay: 200 }}
	out:fade={{ duration: 200 }}
>
	<div class="max-w-7xl mx-auto pb-8">
		<Breadcrumbs />

		<div class="max-w-4xl mx-auto">
			<div
				class="bg-white rounded-lg shadow-lg overflow-hidden"
				in:fly={{ y: 20, duration: 400, delay: 400 }}
			>
				{#if recipe.imagePath}
					<!-- Hero Image Section -->
					<div class="relative h-96 bg-orange-50 bg-gradient-to-br from-amber-50 to-orange-50">
						<img
							src={recipe.imagePath}
							alt={recipe.name}
							class="w-full h-full object-contain p-8"
						/>
					</div>
				{/if}

				<!-- Content Section -->
				<div class="p-8">
					<!-- Header -->
					<header class="mb-8">
						<div class="flex items-center gap-3 mb-2">
							<h1 class="text-4xl font-bold text-gray-800">{recipe.name}</h1>
							<CopyLinkButton ariaLabel="Copy link to {recipe.name} recipe" size="md" />
						</div>
						{#if recipe.description}
							<p class="text-lg text-gray-700 leading-relaxed">{recipe.description}</p>
						{/if}
					</header>

					<!-- Ingredients Section -->
					{#if recipe.ingredients && recipe.ingredients.length > 0}
						<section class="mb-8">
							<h2 class="text-2xl font-bold text-gray-800 mb-4">Ingredients</h2>
							<ul class="space-y-2">
								{#each recipe.ingredients as ingredient (ingredient)}
									<li class="flex items-start">
										<span class="text-amber-600 mr-2 mt-1">•</span>
										<span class="text-gray-700">{ingredient}</span>
									</li>
								{/each}
							</ul>
						</section>
					{/if}

					<!-- Instructions Section -->
					{#if recipe.instructions}
						<section class="mb-8">
							<h2 class="text-2xl font-bold text-gray-800 mb-4">Instructions</h2>
							<p class="text-gray-700 leading-relaxed">{recipe.instructions}</p>
						</section>
					{/if}

					<!-- Notes Section -->
					{#if recipe.notes}
						<section class="mb-8">
							<h2 class="text-2xl font-bold text-gray-800 mb-4">Notes</h2>
							<p class="text-gray-700 leading-relaxed">{recipe.notes}</p>
						</section>
					{/if}

					<!-- Back to Recipes Link -->
					<section class="pt-8 border-t border-gray-200">
						<div class="flex flex-wrap gap-3">
							<a
								href={resolve('/recipes')}
								class="px-4 py-2 bg-blue-100 text-blue-800 rounded-full text-sm font-medium hover:bg-blue-200 transition-colors"
							>
								Back to Recipes
							</a>
						</div>
					</section>
				</div>
			</div>
		</div>
	</div>

	<ScrollToTop />
</main>
