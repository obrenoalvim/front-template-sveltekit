<script lang="ts">
	import { superForm } from 'sveltekit-superforms';
	import { toast } from 'svelte-sonner';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import * as m from '#lib/paraglide/messages.js';
	import {
		Button,
		Card,
		CardHeader,
		CardTitle,
		CardContent,
		Input,
		Label
	} from '#lib/components/ui/index.ts';

	let { data } = $props();

	const { form, errors, enhance, submitting } = superForm(data.form, {
		onUpdated: ({ form }) => {
			if (form.message) toast.error(form.message.text);
		}
	});

	$effect(() => {
		if (page.url.searchParams.get('resetSuccess')) toast.success(m.reset_password_success());
	});
</script>

<svelte:head><title>{m.login_title()} — {m.app_name()}</title></svelte:head>

<div class="mx-auto max-w-sm p-6">
	<Card>
		<CardHeader>
			<CardTitle as="h1">{m.login_title()}</CardTitle>
		</CardHeader>
		<CardContent>
			<form method="POST" novalidate use:enhance class="flex flex-col gap-4">
				<div class="flex flex-col gap-1.5">
					<Label for="email">{m.auth_email_label()}</Label>
					<Input
						id="email"
						name="email"
						type="email"
						autocomplete="email"
						bind:value={$form.email}
					/>
					{#if $errors.email}<p class="text-sm text-destructive">{$errors.email}</p>{/if}
				</div>

				<div class="flex flex-col gap-1.5">
					<Label for="password">{m.auth_password_label()}</Label>
					<Input
						id="password"
						name="password"
						type="password"
						autocomplete="current-password"
						bind:value={$form.password}
					/>
					{#if $errors.password}<p class="text-sm text-destructive">{$errors.password}</p>{/if}
				</div>

				<Button type="submit" disabled={$submitting} class="w-full">{m.login_submit()}</Button>
			</form>

			<div class="mt-4 flex justify-between text-sm text-muted-foreground">
				<a href={resolve('register')} class="hover:text-foreground">{m.login_no_account()}</a>

				<a href={resolve('forgot-password')} class="hover:text-foreground">
					{m.login_forgot_password()}
				</a>
			</div>
		</CardContent>
	</Card>
</div>
