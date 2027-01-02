import { page } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import NotesPageHarness from './notes-page-harness.svelte';

vi.mock('#lib/notes-client.ts', () => ({
	notesApi: {
		list: async () => [
			{
				id: '1',
				title: 'Shopping',
				content: '',
				createdAt: '2026-12-09T12:00:00Z',
				updatedAt: '2026-12-09T12:00:00Z'
			}
		],
		remove: async () => undefined
	}
}));

describe('notes page', () => {
	it('closes the delete dialog after the note is deleted', async () => {
		render(NotesPageHarness);

		await page.getByRole('button', { name: 'Delete' }).click();
		await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click();

		await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
	});
});
