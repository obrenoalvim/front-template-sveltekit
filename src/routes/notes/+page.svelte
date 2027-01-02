<script lang="ts">
	import { createQuery, createMutation, useQueryClient } from '@tanstack/svelte-query';
	import { toast } from 'svelte-sonner';
	import * as m from '#lib/paraglide/messages.js';
	import { noteSchema } from '#lib/schemas.ts';
	import { notesApi, type Note } from '#lib/notes-client.ts';
	import {
		Button,
		Card,
		CardContent,
		Dialog,
		Input,
		Label,
		Table
	} from '#lib/components/ui/index.ts';

	const queryClient = useQueryClient();
	const notesQuery = createQuery(() => ({ queryKey: ['notes'], queryFn: notesApi.list }));
	let notes = $derived(notesQuery.data ?? []);

	let dialogOpen = $state(false);
	let editing = $state<Note | null>(null);
	let title = $state('');
	let content = $state('');
	let fieldErrors = $state<{ title?: string; content?: string }>({});

	let deleteTarget = $state<Note | null>(null);
	let deleteDialogOpen = $state(false);

	function openCreate() {
		editing = null;
		title = '';
		content = '';
		fieldErrors = {};
		dialogOpen = true;
	}

	function openEdit(note: Note) {
		editing = note;
		title = note.title;
		content = note.content;
		fieldErrors = {};
		dialogOpen = true;
	}

	const saveMutation = createMutation(() => ({
		mutationFn: (input: { title: string; content: string }) =>
			editing ? notesApi.update(editing.id, input) : notesApi.create(input),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ['notes'] });
			toast.success(editing ? m.notes_updated() : m.notes_created());
			dialogOpen = false;
		},
		onError: () => toast.error(m.error_generic())
	}));

	const deleteMutation = createMutation(() => ({
		mutationFn: (id: string) => notesApi.remove(id),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ['notes'] });
			toast.success(m.notes_deleted());
			deleteTarget = null;
			deleteDialogOpen = false;
		},
		onError: () => toast.error(m.error_generic())
	}));

	function submit() {
		const result = noteSchema().safeParse({ title, content });
		if (!result.success) {
			const flat = result.error.flatten().fieldErrors;
			fieldErrors = { title: flat.title?.[0], content: flat.content?.[0] };
			return;
		}
		fieldErrors = {};
		saveMutation.mutate(result.data);
	}

	const columns = [
		{ key: 'title', label: m.notes_column_title(), sortable: true },
		{
			key: 'updatedAt',
			label: m.notes_column_updated(),
			sortable: true,
			format: (value: unknown) => new Date(value as string).toLocaleString()
		}
	];
</script>

<svelte:head><title>{m.notes_title()} — {m.app_name()}</title></svelte:head>

<div class="mx-auto max-w-3xl p-6">
	<div class="mb-4 flex items-center justify-between">
		<h1 class="text-xl font-semibold">{m.notes_title()}</h1>
		<Button onclick={openCreate}>{m.notes_new()}</Button>
	</div>

	<Card>
		<CardContent class="pt-6">
			{#if notesQuery.isPending}
				<p class="text-sm text-muted-foreground">…</p>
			{:else if notesQuery.isError}
				<div class="flex flex-wrap items-center justify-between gap-2">
					<p role="alert" class="text-sm text-destructive">{m.error_generic()}</p>
					<Button variant="outline" size="sm" onclick={() => notesQuery.refetch()}>
						{m.notes_try_again()}
					</Button>
				</div>
			{:else if notes.length === 0}
				<p class="text-sm text-muted-foreground">{m.notes_empty()}</p>
			{:else}
				<Table {columns} rows={notes}>
					{#snippet rowActions(row: Note)}
						<div class="flex justify-end gap-2">
							<Button variant="ghost" size="sm" onclick={() => openEdit(row)}>
								{m.notes_edit()}
							</Button>
							<Button
								variant="ghost"
								size="sm"
								onclick={() => {
									deleteTarget = row;
									deleteDialogOpen = true;
								}}
							>
								{m.notes_delete()}
							</Button>
						</div>
					{/snippet}
				</Table>
			{/if}
		</CardContent>
	</Card>
</div>

<Dialog bind:open={dialogOpen} title={editing ? m.notes_edit() : m.notes_new()}>
	<div class="flex flex-col gap-4">
		<div class="flex flex-col gap-1.5">
			<Label for="note-title">{m.notes_title_label()}</Label>
			<Input id="note-title" bind:value={title} />
			{#if fieldErrors.title}<p class="text-sm text-destructive">{fieldErrors.title}</p>{/if}
		</div>
		<div class="flex flex-col gap-1.5">
			<Label for="note-content">{m.notes_content_label()}</Label>
			<Input id="note-content" bind:value={content} />
			{#if fieldErrors.content}<p class="text-sm text-destructive">{fieldErrors.content}</p>{/if}
		</div>
	</div>
	{#snippet footer()}
		<Button variant="outline" onclick={() => (dialogOpen = false)}>{m.notes_cancel()}</Button>
		<Button onclick={submit} disabled={saveMutation.isPending}>{m.notes_save()}</Button>
	{/snippet}
</Dialog>

<Dialog
	bind:open={deleteDialogOpen}
	title={m.notes_delete_confirm_title()}
	description={m.notes_delete_confirm_description()}
>
	{#snippet footer()}
		<Button variant="outline" onclick={() => (deleteDialogOpen = false)}>{m.notes_cancel()}</Button>
		<Button
			variant="destructive"
			disabled={deleteMutation.isPending}
			onclick={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
		>
			{m.notes_delete()}
		</Button>
	{/snippet}
</Dialog>
