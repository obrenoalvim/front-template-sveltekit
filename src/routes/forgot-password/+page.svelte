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
		resetForm: false,
		onUpdated: ({ form }) => {
			if (!form.message) return;
			if (form.message.status === 'success') toast.success(form.message.text);
			else toast.error(form.message.text);
		}
	});
</script>

<svelte:head><title>{m.forgot_password_title()} — {m.app_name()}</title></svelte:head>

<div class="mx-auto max-w-sm p-6">
	<Card>
		<CardHeader>
			<CardTitle as="h1">{m.forgot_password_title()}</CardTitle>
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

				<Button type="submit" disabled={$submitting} class="w-full">
					{m.forgot_password_submit()}
				</Button>
			</form>
		</CardContent>
	</Card>
</div>
