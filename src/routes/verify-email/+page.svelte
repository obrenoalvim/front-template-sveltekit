<script lang="ts">
	import { resolve } from '$app/paths';
	import * as m from '$lib/paraglide/messages';
	import { Button, Card, CardHeader, CardTitle, CardContent } from '$lib/components/ui';

	let { data } = $props();
</script>

<svelte:head><title>{m.verify_email_title()} — {m.app_name()}</title></svelte:head>

<div class="mx-auto max-w-sm p-6">
	<Card>
		<CardHeader>
			<CardTitle>{m.verify_email_title()}</CardTitle>
		</CardHeader>
		<CardContent class="flex flex-col gap-4">
			<p class={data.success ? '' : 'text-destructive'}>
				{data.success ? m.verify_email_success() : m.verify_email_error()}
			</p>
			<a href={resolve('/login')}><Button class="w-full">{m.nav_login()}</Button></a>
		</CardContent>
	</Card>
</div>
