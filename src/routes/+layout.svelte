<script lang="ts">
	import { ModeWatcher } from 'mode-watcher';
	import { Toaster } from 'svelte-sonner';
	import ThemeToggle from '$lib/components/theme-toggle.svelte';
	import './layout.css';
	import favicon from '$lib/assets/favicon.svg';

	let { children } = $props();
</script>

<svelte:head><link rel="icon" href={favicon} /></svelte:head>

<ModeWatcher />
<Toaster richColors closeButton />

<header class="flex items-center justify-end gap-2 border-b border-border p-3">
	<ThemeToggle />
</header>

{@render children()}
