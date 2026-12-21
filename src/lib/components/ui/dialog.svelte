<script lang="ts">
	import { Dialog as DialogPrimitive } from 'bits-ui';
	import { cn } from '#lib/utils.ts';
	import type { Snippet } from 'svelte';

	let {
		open = $bindable(false),
		title,
		description,
		children,
		footer
	}: {
		open?: boolean;
		title: string;
		description?: string;
		children?: Snippet;
		footer?: Snippet;
	} = $props();
</script>

<DialogPrimitive.Root bind:open>
	<DialogPrimitive.Portal>
		<DialogPrimitive.Overlay class="fixed inset-0 z-50 bg-black/50" />
		<DialogPrimitive.Content
			class={cn(
				'fixed top-1/2 left-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2',
				'rounded-lg border border-border bg-background p-6 shadow-lg'
			)}
		>
			<DialogPrimitive.Title class="text-lg font-semibold">{title}</DialogPrimitive.Title>
			{#if description}
				<DialogPrimitive.Description class="mt-1 text-sm text-muted-foreground">
					{description}
				</DialogPrimitive.Description>
			{/if}
			{#if children}
				<div class="mt-4">
					{@render children()}
				</div>
			{/if}
			{#if footer}
				<div class="mt-6 flex justify-end gap-2">
					{@render footer()}
				</div>
			{/if}
		</DialogPrimitive.Content>
	</DialogPrimitive.Portal>
</DialogPrimitive.Root>
