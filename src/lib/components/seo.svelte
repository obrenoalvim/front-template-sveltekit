<script lang="ts">
	import { page } from '$app/state';
	import { env } from '$env/dynamic/public';

	let {
		title,
		description,
		image
	}: {
		title: string;
		description: string;
		image?: string;
	} = $props();

	const appUrl = env.PUBLIC_APP_URL || 'http://localhost:5173';
	let canonical = $derived(new URL(page.url.pathname, appUrl).toString());
	let ogImage = $derived(image ?? `${appUrl}/og?title=${encodeURIComponent(title)}`);
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href={canonical} />

	<meta property="og:type" content="website" />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content={canonical} />
	<meta property="og:image" content={ogImage} />

	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={ogImage} />
</svelte:head>
