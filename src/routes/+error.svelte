<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import * as m from '#lib/paraglide/messages.js';
	import { Button } from '#lib/components/ui/index.ts';
</script>

<svelte:head><title>{page.status} — {m.app_name()}</title></svelte:head>

<div class="mx-auto flex max-w-sm flex-col gap-6 p-6">
	{#if page.status === 404}
		<h1 class="text-xl font-semibold">{m.error_page_not_found_title()}</h1>
		<p class="text-sm text-muted-foreground">{m.error_page_not_found_description()}</p>
		<div>
			<Button href={resolve('/')}>{m.error_back_home()}</Button>
		</div>
	{:else}
		<h1 class="text-xl font-semibold">{page.status}</h1>
		<p class="text-sm text-muted-foreground">{m.error_generic()}</p>
	{/if}
</div>
