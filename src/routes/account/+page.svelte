<script lang="ts">
	import { superForm } from 'sveltekit-superforms';
	import { toast } from 'svelte-sonner';
	import * as m from '#lib/paraglide/messages.js';
	import {
		Button,
		Card,
		CardHeader,
		CardTitle,
		CardDescription,
		CardContent,
		Input,
		Label,
		Dialog
	} from '#lib/components/ui/index.ts';

	let { data, form: result } = $props();

	const { form, errors, enhance, submitting } = superForm(data.form, {
		id: 'change-password',
		onUpdated: ({ form }) => {
			if (!form.message) return;
			if (form.message.status === 'success') toast.success(form.message.text);
			else toast.error(form.message.text);
		}
	});

	let deleteDialogOpen = $state(false);
</script>

<svelte:head><title>{m.account_title()} — {m.app_name()}</title></svelte:head>

<div class="mx-auto flex max-w-sm flex-col gap-6 p-6">
	<h1 class="text-xl font-semibold">{m.account_title()}</h1>
	<p class="text-sm text-muted-foreground">{data.user.email}</p>

	<Card>
		<CardHeader>
			<CardTitle>{m.account_change_password_title()}</CardTitle>
		</CardHeader>
		<CardContent>
			<form
				method="POST"
				action="?/changePassword"
				novalidate
				use:enhance
				class="flex flex-col gap-4"
			>
				<div class="flex flex-col gap-1.5">
					<Label for="currentPassword">{m.auth_current_password_label()}</Label>
					<Input
						id="currentPassword"
						name="currentPassword"
						type="password"
						autocomplete="current-password"
						bind:value={$form.currentPassword}
					/>
					{#if $errors.currentPassword}<p class="text-sm text-destructive">
							{$errors.currentPassword}
						</p>{/if}
				</div>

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
					{m.account_change_password_submit()}
				</Button>
			</form>
		</CardContent>
	</Card>

	<Card class="border-destructive/50">
		<CardHeader>
			<CardTitle>{m.account_delete_title()}</CardTitle>
			<CardDescription>{m.account_delete_description()}</CardDescription>
		</CardHeader>
		<CardContent>
			{#if result?.deleteError}<p role="alert" class="mb-4 text-sm text-destructive">
					{result.deleteError}
				</p>{/if}
			<Button variant="destructive" onclick={() => (deleteDialogOpen = true)}>
				{m.account_delete_title()}
			</Button>
		</CardContent>
	</Card>
</div>

<Dialog
	bind:open={deleteDialogOpen}
	title={m.account_delete_confirm_title()}
	description={m.account_delete_confirm_description()}
>
	{#snippet footer()}
		<Button variant="outline" onclick={() => (deleteDialogOpen = false)}>
			{m.account_delete_cancel()}
		</Button>
		<form method="POST" action="?/deleteAccount">
			<Button type="submit" variant="destructive">{m.account_delete_submit()}</Button>
		</form>
	{/snippet}
</Dialog>
