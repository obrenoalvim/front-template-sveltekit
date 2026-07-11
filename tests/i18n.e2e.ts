import { expect, test } from '@playwright/test';

test('switches language and localizes the URL', async ({ page }) => {
	await page.goto('/', { waitUntil: 'networkidle' });
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('SvelteKit front-end template');

	await page.getByLabel('Language').selectOption('pt');
	await expect(page).toHaveURL('/pt');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText(
		'Template de front-end SvelteKit'
	);

	await page.getByLabel('Language').selectOption('en');
	await expect(page).toHaveURL('/');
});
