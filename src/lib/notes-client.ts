export type Note = {
	id: string;
	title: string;
	content: string;
	createdAt: string;
	updatedAt: string;
};

export type NoteInput = { title: string; content: string };

async function json<T>(response: Response): Promise<T> {
	if (!response.ok) throw new Error(await response.text());
	if (response.status === 204) return undefined as T;
	return response.json();
}

export const notesApi = {
	list: () => fetch('/api/notes').then((r) => json<Note[]>(r)),
	create: (input: NoteInput) =>
		fetch('/api/notes', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(input)
		}).then((r) => json<Note>(r)),
	update: (id: string, input: NoteInput) =>
		fetch(`/api/notes/${id}`, {
			method: 'PUT',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(input)
		}).then((r) => json<Note>(r)),
	remove: (id: string) => fetch(`/api/notes/${id}`, { method: 'DELETE' }).then((r) => json<void>(r))
};
