<script lang="ts">
	import { resolve } from '$app/paths';
	import type { Recipe } from '$lib/types/recipes';
	import { fly } from 'svelte/transition';

	export let recipes: Recipe[];
	/**
	 * Background for the thumbnail tile, so each section can tint it with its own colors. A whole
	 * literal class string, so Tailwind can see it.
	 */
	export let thumbnailClass = 'bg-gray-100 border-gray-200';
</script>

<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
	{#each recipes as recipe, i (recipe.name)}
		<div
			class="rounded-lg border border-gray-200 overflow-hidden"
			in:fly={{ y: 20, duration: 400, delay: i * 50 }}
		>
			<a
				href={resolve(`/recipes/${recipe.slug}`)}
				class="block p-4 bg-gray-50 hover:bg-gray-100 hover:text-gray-900 transition-colors duration-200"
				data-sveltekit-prefetch
			>
				<div class="flex items-center gap-4">
					{#if recipe.thumbnailImagePath}
						<div class="h-20 w-20 shrink-0 rounded-lg border p-2 {thumbnailClass}">
							<img
								src={recipe.thumbnailImagePath}
								alt=""
								class="h-full w-full object-contain"
								loading="lazy"
							/>
						</div>
					{/if}
					<div class="flex-1">
						<h3 class="font-semibold text-gray-800 mb-1">{recipe.name}</h3>
						{#if recipe.description}
							<p class="text-sm text-gray-600">{recipe.description}</p>
						{/if}
					</div>
				</div>
			</a>
		</div>
	{/each}
</div>
