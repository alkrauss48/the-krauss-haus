import { describe, it, expect, vi } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { render, screen, fireEvent, within } from '@testing-library/svelte';
import { get, readable } from 'svelte/store';
import { mobileNavOpen } from '$lib/stores/mobileNav';
import { allCollections } from '$lib/data/all-collections';

vi.mock('$app/navigation', () => ({ afterNavigate: vi.fn() }));
vi.mock('$app/stores', () => ({
	page: readable({ url: new URL('https://x.test/collections/tiki-mugs') })
}));

import SiteNav from './SiteNav.svelte';

function renderNav() {
	const onSearch = vi.fn();
	render(SiteNav, { onSearch });
	return { onSearch };
}

describe('SiteNav', () => {
	it('opens a group and shows every cocktail collection without visiting /collections', async () => {
		renderNav();
		const explore = screen.getByRole('button', { name: 'Explore' });
		expect(explore).toHaveAttribute('aria-expanded', 'false');

		await fireEvent.click(explore);

		expect(explore).toHaveAttribute('aria-expanded', 'true');
		const panel = document.getElementById(explore.getAttribute('aria-controls')!)!;
		for (const collection of allCollections) {
			expect(within(panel).getByRole('link', { name: collection.title })).toHaveAttribute(
				'href',
				`/collections/${collection.slug}`
			);
		}
	});

	it('keeps only one group open at a time and closes on Escape', async () => {
		renderNav();
		const menus = screen.getByRole('button', { name: 'Menus' });
		const more = screen.getByRole('button', { name: 'More' });

		await fireEvent.click(menus);
		await fireEvent.click(more);
		expect(menus).toHaveAttribute('aria-expanded', 'false');
		expect(more).toHaveAttribute('aria-expanded', 'true');

		await fireEvent.keyDown(window, { key: 'Escape' });
		expect(more).toHaveAttribute('aria-expanded', 'false');
		expect(more).toHaveFocus();
	});

	it('marks the current page', async () => {
		renderNav();
		await fireEvent.click(screen.getByRole('button', { name: 'Explore' }));
		expect(screen.getByRole('link', { name: 'Tiki Mugs' })).toHaveAttribute('aria-current', 'page');
	});

	it('toggles the mobile menu', async () => {
		renderNav();
		const toggle = screen.getByRole('button', { name: 'Open menu' });

		await fireEvent.click(toggle);

		expect(toggle).toHaveAttribute('aria-expanded', 'true');
		expect(toggle).toHaveAccessibleName('Close menu');
		const panel = document.getElementById('site-nav-mobile')!;
		expect(within(panel).getByRole('link', { name: 'Dilution Calculator' })).toBeInTheDocument();
		expect(get(mobileNavOpen)).toBe(true);

		await fireEvent.click(toggle);
		expect(get(mobileNavOpen)).toBe(false);
	});

	it('switches display options on and off from their own button, keeping the panel open', async () => {
		localStorage.clear();
		renderNav();
		const options = screen.getByRole('button', { name: 'Display options' });
		expect(options).toHaveAttribute('aria-expanded', 'false');

		await fireEvent.click(options);

		const panel = document.getElementById(options.getAttribute('aria-controls')!)!;
		expect(panel).toHaveAccessibleName('Show on drinks');
		const alcohol = within(panel).getByRole('switch', { name: 'Alcohol content' });
		expect(alcohol).toHaveAttribute('aria-checked', 'false');
		await fireEvent.click(alcohol);
		expect(alcohol).toHaveAttribute('aria-checked', 'true');
		expect(options).toHaveAttribute('aria-expanded', 'true');
		expect(within(panel).getByRole('switch', { name: 'Cost' })).toHaveAttribute(
			'aria-checked',
			'false'
		);

		await fireEvent.click(alcohol);
		expect(alcohol).toHaveAttribute('aria-checked', 'false');
	});

	it('closes display options on Escape and returns focus to the button', async () => {
		renderNav();
		const options = screen.getByRole('button', { name: 'Display options' });
		await fireEvent.click(options);

		await fireEvent.keyDown(window, { key: 'Escape' });

		expect(options).toHaveAttribute('aria-expanded', 'false');
		expect(options).toHaveFocus();
	});

	it('keeps display options and the nav menus from being open together', async () => {
		renderNav();
		const options = screen.getByRole('button', { name: 'Display options' });
		const more = screen.getByRole('button', { name: 'More' });
		const mobile = screen.getByRole('button', { name: 'Open menu' });

		await fireEvent.click(more);
		await fireEvent.click(options);
		expect(more).toHaveAttribute('aria-expanded', 'false');
		expect(options).toHaveAttribute('aria-expanded', 'true');

		await fireEvent.click(more);
		expect(options).toHaveAttribute('aria-expanded', 'false');

		await fireEvent.click(options);
		await fireEvent.click(mobile);
		expect(options).toHaveAttribute('aria-expanded', 'false');

		await fireEvent.click(options);
		expect(mobile).toHaveAttribute('aria-expanded', 'false');
	});

	it('closes display options on a click outside the panel', async () => {
		renderNav();
		const options = screen.getByRole('button', { name: 'Display options' });
		await fireEvent.click(options);

		await fireEvent.pointerDown(document.body);

		expect(options).toHaveAttribute('aria-expanded', 'false');
	});

	it('keeps the display switches out of More but offers them in the mobile menu', async () => {
		localStorage.clear();
		renderNav();
		await fireEvent.click(screen.getByRole('button', { name: 'More' }));
		expect(screen.queryByRole('switch')).not.toBeInTheDocument();

		await fireEvent.click(screen.getByRole('button', { name: 'Open menu' }));
		const panel = document.getElementById('site-nav-mobile')!;
		const prefs = within(panel).getByRole('region', { name: 'Show on drinks' });
		const volume = within(prefs).getByRole('switch', { name: 'Drink volume' });
		await fireEvent.click(volume);
		expect(volume).toHaveAttribute('aria-checked', 'true');
		expect(screen.getByRole('button', { name: 'Close menu' })).toHaveAttribute(
			'aria-expanded',
			'true'
		);
	});

	it('hands search off to the layout', async () => {
		const { onSearch } = renderNav();
		await fireEvent.click(screen.getByRole('button', { name: 'Open search' }));
		expect(onSearch).toHaveBeenCalledOnce();
	});
});
