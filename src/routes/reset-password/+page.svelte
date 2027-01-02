<script lang="ts">
	import { superForm } from 'sveltekit-superforms';
	import { toast } from 'svelte-sonner';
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
</script>

<svelte:head><title>{m.reset_password_title()} — {m.app_name()}</title></svelte:head>

<div class="mx-auto max-w-sm p-6">
	<Card>
		<CardHeader>
			<CardTitle as="h1">{m.reset_password_title()}</CardTitle>
		</CardHeader>
		<CardContent>
			<form method="POST" novalidate use:enhance class="flex flex-col gap-4">
				<input type="hidden" name="token" bind:value={$form.token} />

				<div class="flex flex-col gap-1.5">
					<Label for="newPassword">{m.auth_new_password_label()}</Label>
					<Input
						id="newPassword"
						name="newPassword"
						type="password"
						autocomplete="new-password"
						bind:value={$form.newPassword}
					/>
					{#if $errors.newPassword}<p class="text-sm text-destructive">
							{$errors.newPassword}
						</p>{/if}
				</div>

				<div class="flex flex-col gap-1.5">
					<Label for="confirmPassword">{m.auth_confirm_password_label()}</Label>
					<Input
						id="confirmPassword"
						name="confirmPassword"
						type="password"
						autocomplete="new-password"
						bind:value={$form.confirmPassword}
					/>
					{#if $errors.confirmPassword}<p class="text-sm text-destructive">
							{$errors.confirmPassword}
						</p>{/if}
				</div>

				<Button type="submit" disabled={$submitting} class="w-full">
					{m.reset_password_submit()}
				</Button>
			</form>
		</CardContent>
	</Card>
</div>
