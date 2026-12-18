/**
 * Recipe images are optional, so the list has to render cleanly both with and without one.
 */
import { describe, it, expect } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/svelte';
import type { Recipe } from '$lib/types/recipes';
import RecipeList from './RecipeList.svelte';

const withImage: Recipe = {
	name: 'Grenadine',
	slug: 'grenadine',
	description: 'Pomegranate syrup.',
	imagePath: 'https://cdn.test/images/recipes/full-webp/grenadine.webp',
	thumbnailImagePath: 'https://cdn.test/images/recipes/thumbnail-webp/grenadine.webp'
};

const withoutImage: Recipe = {
	name: 'Orgeat',
	slug: 'orgeat',
	description: 'Almond syrup.'
};

describe('RecipeList', () => {
	it('shows the thumbnail for a recipe that has one, and no image for one that does not', () => {
		const { container } = render(RecipeList, { recipes: [withImage, withoutImage] });

		const images = container.querySelectorAll('img');
		expect(images).toHaveLength(1);
		expect(images[0]).toHaveAttribute('src', withImage.thumbnailImagePath);

		expect(screen.getByText('Grenadine').closest('a')).toHaveAttribute(
			'href',
			'/recipes/grenadine'
		);
		expect(screen.getByText('Orgeat')).toBeInTheDocument();
	});
});
