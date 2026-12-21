<script lang="ts">
	import * as m from '#lib/paraglide/messages.js';
	import Seo from '#lib/components/seo.svelte';
	import JsonLd from '#lib/components/json-ld.svelte';
</script>

<Seo title={`${m.app_name()} — ${m.home_title()}`} description={m.home_subtitle()} />
<JsonLd
	data={{
		'@context': 'https://schema.org',
		'@type': 'WebSite',
		name: m.app_name(),
		description: m.home_subtitle()
	}}
/>

<div class="mx-auto max-w-2xl p-6">
	<h1 class="text-2xl font-semibold">{m.home_title()}</h1>
	<p class="mt-2 text-muted-foreground">{m.home_subtitle()}</p>
</div>
