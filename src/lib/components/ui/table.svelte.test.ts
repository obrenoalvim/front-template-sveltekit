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

	it('keeps a valid page and its rows when the last row of the page is removed', async () => {
		const { rerender } = render(Table, { columns, rows, pageSize: 2 });
		await page.getByRole('button', { name: 'Next' }).click();
		await expect.element(page.getByText('Page 2 of 2')).toBeInTheDocument();

		await rerender({ columns, rows: rows.slice(0, 2), pageSize: 2 });

		await expect.element(page.getByRole('cell', { name: 'Charlie' })).toBeInTheDocument();
		await expect.element(page.getByRole('cell', { name: 'Alice' })).toBeInTheDocument();
		await expect.element(page.getByRole('button', { name: 'Next' })).not.toBeInTheDocument();
	});

	it('clamps the page when rows shrink and Prev goes to the page before', async () => {
		const fiveRows = [
			{ title: 'A' },
			{ title: 'B' },
			{ title: 'C' },
			{ title: 'D' },
			{ title: 'E' }
		];
		const { rerender } = render(Table, { columns, rows: fiveRows, pageSize: 2 });
		await page.getByRole('button', { name: 'Next' }).click();
		await page.getByRole('button', { name: 'Next' }).click();
		await expect.element(page.getByText('Page 3 of 3')).toBeInTheDocument();

		await rerender({ columns, rows: fiveRows.slice(0, 4), pageSize: 2 });
		await expect.element(page.getByText('Page 2 of 2')).toBeInTheDocument();

		await page.getByRole('button', { name: 'Prev' }).click();
		await expect.element(page.getByText('Page 1 of 2')).toBeInTheDocument();
	});

	it('sets aria-sort on the active column through the three states', async () => {
		render(Table, { columns, rows });
		const header = page.getByRole('button', { name: 'Title' });
		const sortState = () => header.element().closest('th')?.getAttribute('aria-sort') ?? null;

		await expect.poll(sortState).toBeNull();

		await header.click();
		await expect.poll(sortState).toBe('ascending');

		await header.click();
		await expect.poll(sortState).toBe('descending');
	});

	it('sorts a date column by its real value, not by its formatted text', async () => {
		const dateColumns = [
			{
				key: 'updatedAt',
				label: 'Updated',
				sortable: true,
				format: (value: unknown) =>
					new Date(value as string).toLocaleDateString('en-US', { timeZone: 'UTC' })
			}
		];
		const dateRows = [{ updatedAt: '2026-12-10T12:00:00Z' }, { updatedAt: '2026-12-09T12:00:00Z' }];
		render(Table, { columns: dateColumns, rows: dateRows });
		const header = page.getByRole('button', { name: 'Updated' });

		await header.click();
		await expect.element(firstDataCell()).toHaveTextContent('12/9/2026');

		await header.click();
		await expect.element(firstDataCell()).toHaveTextContent('12/10/2026');
	});

	it('sorts text with locale rules', async () => {
		const textRows = [
			{ title: 'Zebra' },
			{ title: 'abacaxi' },
			{ title: 'água' },
			{ title: 'zebra' }
		];
		render(Table, { columns, rows: textRows });
		const header = page.getByRole('button', { name: 'Title' });

		await header.click();
		await expect.element(firstDataCell()).toHaveTextContent('abacaxi');

		await header.click();
		await expect.element(firstDataCell()).toHaveTextContent('Zebra');
	});
});
