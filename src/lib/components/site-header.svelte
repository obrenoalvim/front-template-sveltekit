<script lang="ts">
	import { resolve } from '$app/paths';
	import * as m from '$lib/paraglide/messages';
	import ThemeToggle from '$lib/components/theme-toggle.svelte';
	import LanguageSwitcher from '$lib/components/language-switcher.svelte';
	import { Button } from '$lib/components/ui';

	let { user }: { user?: { email: string } | null } = $props();
</script>

<header class="flex items-center justify-between gap-4 border-b border-border p-3">
	<nav class="flex items-center gap-4 text-sm">
		<a href={resolve('/')} class="font-semibold">{m.app_name()}</a>
		<a href={resolve('/notes')} class="text-muted-foreground hover:text-foreground"
			>{m.nav_notes()}</a
		>
	</nav>

	<div class="flex items-center gap-2">
		<LanguageSwitcher />
		<ThemeToggle />
		{#if user}
			<a href={resolve('/account')} class="text-sm text-muted-foreground hover:text-foreground">
				{m.nav_account()}
			</a>
			<form method="POST" action={resolve('/logout')}>
				<Button type="submit" variant="ghost" size="sm">{m.nav_logout()}</Button>
			</form>
		{:else}
			<a href={resolve('/login')}>
				<Button variant="ghost" size="sm">{m.nav_login()}</Button>
			</a>
			<a href={resolve('/register')}>
				<Button size="sm">{m.nav_register()}</Button>
			</a>
		{/if}
	</div>
</header>
