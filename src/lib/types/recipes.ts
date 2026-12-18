export interface Recipe {
	name: string;
	slug: string;
	description?: string;
	/**
	 * CDN URLs for the recipe's illustration, under `images/recipes/` (never `images/cocktails/`).
	 * Optional, but set both or neither: the detail page uses the full image, lists and search
	 * use the thumbnail.
	 */
	imagePath?: string;
	thumbnailImagePath?: string;
	ingredients?: string[];
	instructions?: string;
	notes?: string;
}

/**
 * Recipe categories for filtering
 */
export interface RecipeCategory {
	label: string;
	color: string;
	recipes: Recipe[];
}
