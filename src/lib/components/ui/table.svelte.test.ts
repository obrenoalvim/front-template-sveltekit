import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import Table from './table.svelte';

const columns = [{ key: 'title', label: 'Title', sortable: true }];
const rows = [{ title: 'Charlie' }, { title: 'Alice' }, { title: 'Bob' }];

function firstDataCell() {
	// row 0 is the header row (columnheader cells); row 1 is the first data row.
	return page.getByRole('row').nth(1).getByRole('cell').first();
}

describe('Table', () => {
	it('renders rows in the given order by default', async () => {
		render(Table, { columns, rows });
		await expect.element(firstDataCell()).toHaveTextContent('Charlie');
	});

	it('sorts rows ascending/descending when the column header is clicked', async () => {
		render(Table, { columns, rows });
		const header = page.getByRole('button', { name: 'Title' });

		await header.click();
		await expect.element(firstDataCell()).toHaveTextContent('Alice');

		await header.click();
		await expect.element(firstDataCell()).toHaveTextContent('Charlie');
	});
});
