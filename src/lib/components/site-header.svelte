<script lang="ts">
	import { resolve } from '$app/paths';
	import * as m from '#lib/paraglide/messages.js';
	import ThemeToggle from '#lib/components/theme-toggle.svelte';
	import LanguageSwitcher from '#lib/components/language-switcher.svelte';
	import { Button } from '#lib/components/ui/index.ts';

	let { user }: { user?: { email: string } | null } = $props();
</script>

<header
	class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-border p-3"
>
	<nav class="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
		<a href={resolve('/')} class="font-semibold">{m.app_name()}</a>

		<a href={resolve('notes')} class="text-muted-foreground hover:text-foreground">
			{m.nav_notes()}
		</a>
	</nav>

	<div class="flex flex-wrap items-center gap-2">
		<LanguageSwitcher />
		<ThemeToggle />
		{#if user}
			<a href={resolve('account')} class="text-sm text-muted-foreground hover:text-foreground">
				{m.nav_account()}
			</a>

			<form method="POST" action={resolve('logout')}>
				<Button type="submit" variant="ghost" size="sm">{m.nav_logout()}</Button>
			</form>
		{:else}
			<Button href={resolve('login')} variant="ghost" size="sm">{m.nav_login()}</Button>
			<Button href={resolve('register')} size="sm">{m.nav_register()}</Button>
		{/if}
	</div>
</header>
