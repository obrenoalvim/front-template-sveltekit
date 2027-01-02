import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import CardTitle from './card-title.svelte';

describe('CardTitle', () => {
	it('renders an h2 by default', async () => {
		render(CardTitle);
		await expect.element(page.getByRole('heading', { level: 2 })).toBeInTheDocument();
	});

	it('renders the tag passed in as', async () => {
		render(CardTitle, { as: 'h1' });
		await expect.element(page.getByRole('heading', { level: 1 })).toBeInTheDocument();
	});

	it('keeps the class passed by the caller', async () => {
		render(CardTitle, { as: 'h1', class: 'custom-class' });
		await expect.element(page.getByRole('heading', { level: 1 })).toHaveClass('custom-class');
	});
});
