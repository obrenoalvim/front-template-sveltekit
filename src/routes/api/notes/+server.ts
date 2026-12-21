import { error } from '@sveltejs/kit';
import { apiFetch, ApiError } from '#lib/server/api-client.ts';
import { getSessionCookies } from '#lib/server/auth-cookies.ts';
import type { NoteRequest, NoteResponse } from '#lib/server/spring-types.ts';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async (event) => {
	if (!event.locals.user) error(401);
	const { accessToken } = getSessionCookies(event.cookies);

	try {
		const notes = await apiFetch<NoteResponse[]>('/api/notes', { accessToken, fetch: event.fetch });
		return Response.json(notes);
	} catch (err) {
		if (err instanceof ApiError) error(err.status, err.message);
		throw err;
	}
};

export const POST: RequestHandler = async (event) => {
	if (!event.locals.user) error(401);
	const { accessToken } = getSessionCookies(event.cookies);
	const body = (await event.request.json()) as NoteRequest;

	try {
		const note = await apiFetch<NoteResponse>('/api/notes', {
			method: 'POST',
			body,
			accessToken,
			fetch: event.fetch
		});
		return Response.json(note, { status: 201 });
	} catch (err) {
		if (err instanceof ApiError) error(err.status, err.message);
		throw err;
	}
};
