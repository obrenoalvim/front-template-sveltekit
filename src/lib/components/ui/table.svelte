<script lang="ts" generics="T extends Record<string, unknown>">
	import type { Snippet } from 'svelte';
	import { cn } from '#lib/utils.ts';

	type Column = {
		key: string;
		label: string;
		sortable?: boolean;
		format?: (value: unknown) => string;
	};

	let {
		columns,
		rows,
		pageSize = 10,
		class: className,
		rowActions
	}: {
		columns: Column[];
		rows: T[];
		pageSize?: number;
		class?: string;
		rowActions?: Snippet<[T]>;
	} = $props();

	let sortKey = $state<string | null>(null);
	let sortDir = $state<'asc' | 'desc'>('asc');
	let page = $state(1);

	function toggleSort(key: string) {
		if (sortKey === key) {
			sortDir = sortDir === 'asc' ? 'desc' : 'asc';
		} else {
			sortKey = key;
			sortDir = 'asc';
		}
		page = 1;
	}

	let sorted = $derived.by(() => {
		if (!sortKey) return rows;
		const key = sortKey;
		return [...rows].sort((a, b) => {
			const av = a[key];
			const bv = b[key];
			if (av === bv) return 0;
			const result =
				typeof av === 'string' && typeof bv === 'string'
					? av.localeCompare(bv)
					: av! > bv!
						? 1
						: -1;
			return sortDir === 'asc' ? result : -result;
		});
	});

	let totalPages = $derived(Math.max(1, Math.ceil(sorted.length / pageSize)));
	let currentPage = $derived(Math.min(page, totalPages));
	let paged = $derived(sorted.slice((currentPage - 1) * pageSize, currentPage * pageSize));
</script>

<div class={cn('w-full', className)}>
	<table class="w-full border-collapse text-sm">
		<thead>
			<tr class="border-b border-border">
				{#each columns as col (col.key)}
					<th
						class="p-2 text-left font-medium text-muted-foreground"
						aria-sort={sortKey === col.key
							? sortDir === 'asc'
								? 'ascending'
								: 'descending'
							: undefined}
					>
						{#if col.sortable}
							<button
								type="button"
								class="flex items-center gap-1 hover:text-foreground"
								onclick={() => toggleSort(col.key)}
							>
								{col.label}
								{#if sortKey === col.key}
									<span aria-hidden="true">{sortDir === 'asc' ? '↑' : '↓'}</span>
								{/if}
							</button>
						{:else}
							{col.label}
						{/if}
					</th>
				{/each}
				{#if rowActions}<td></td>{/if}
			</tr>
		</thead>
		<tbody>
			{#each paged as row, i (i)}
				<tr class="border-b border-border last:border-0">
					{#each columns as col (col.key)}
						<td class="p-2">{col.format ? col.format(row[col.key]) : (row[col.key] as string)}</td>
					{/each}
					{#if rowActions}
						<td class="p-2 text-right">{@render rowActions(row)}</td>
					{/if}
				</tr>
			{/each}
		</tbody>
	</table>

	{#if totalPages > 1}
		<div class="mt-3 flex items-center justify-between text-sm">
			<span class="text-muted-foreground">Page {currentPage} of {totalPages}</span>
			<div class="flex gap-2">
				<button
					type="button"
					class="rounded-md border border-input px-2 py-1 disabled:opacity-50"
					disabled={currentPage <= 1}
					onclick={() => (page = currentPage - 1)}
				>
					Prev
				</button>
				<button
					type="button"
					class="rounded-md border border-input px-2 py-1 disabled:opacity-50"
					disabled={currentPage >= totalPages}
					onclick={() => (page = currentPage + 1)}
				>
					Next
				</button>
			</div>
		</div>
	{/if}
</div>
