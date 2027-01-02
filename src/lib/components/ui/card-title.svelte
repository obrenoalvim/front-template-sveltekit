<script lang="ts">
	import { cn } from '#lib/utils.ts';
	import type { HTMLAttributes } from 'svelte/elements';

	type Props = HTMLAttributes<HTMLHeadingElement> & { as?: 'h1' | 'h2' | 'h3' };

	let { as: tag = 'h2', class: className, children, ...rest }: Props = $props();
</script>

<svelte:element this={tag} class={cn('leading-none font-semibold', className)} {...rest}>
	{@render children?.()}
</svelte:element>
