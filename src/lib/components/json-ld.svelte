<script lang="ts">
	let { data }: { data: Record<string, unknown> } = $props();

	// Escape `<` so a value can't break out of the JSON-LD block; tag built via
	// concatenation because Svelte's compiler chokes on a literal script tag in markup.
	const OPEN = '<' + 'script type="application/ld+json">';
	const CLOSE = '<' + '/script>';

	let json = $derived(JSON.stringify(data).split('<').join('\\u003c'));
	let html = $derived(OPEN + json + CLOSE);
</script>

<svelte:head>
	<!-- eslint-disable-next-line svelte/no-at-html-tags -- `html` is a JSON.stringify() of `data` with `<` escaped, not raw markup -->
	{@html html}
</svelte:head>
