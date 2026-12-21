<script lang="ts">
	import { cn } from '#lib/utils.ts';
	import type { HTMLLabelAttributes } from 'svelte/elements';

	let { class: className, children, ...rest }: HTMLLabelAttributes = $props();
</script>

<label class={cn('text-sm leading-none font-medium select-none', className)} {...rest}>
	{@render children?.()}
</label>
