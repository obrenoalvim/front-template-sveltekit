<script lang="ts">
	import { resolve } from '$app/paths';
	import * as m from '#lib/paraglide/messages.js';
	import { Button, Card, CardHeader, CardTitle, CardContent } from '#lib/components/ui/index.ts';

	let { data } = $props();
</script>

<svelte:head><title>{m.verify_email_title()} — {m.app_name()}</title></svelte:head>

<div class="mx-auto max-w-sm p-6">
	<Card>
		<CardHeader>
			<CardTitle as="h1">{m.verify_email_title()}</CardTitle>
		</CardHeader>
		<CardContent class="flex flex-col gap-4">
			<p class={data.success ? '' : 'text-destructive'}>
				{data.success ? m.verify_email_success() : m.verify_email_error()}
			</p>
			<Button href={resolve('login')} class="w-full">{m.nav_login()}</Button>
		</CardContent>
	</Card>
</div>
