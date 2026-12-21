import { error } from '@sveltejs/kit';
import { apiFetch, ApiError } from '#lib/server/api-client.ts';
import { getSessionCookies } from '#lib/server/auth-cookies.ts';
import type { NoteRequest, NoteResponse } from '#lib/server/spring-types.ts';
import type { RequestHandler } from './$types';

export const PUT: RequestHandler = async (event) => {
	if (!event.locals.user) error(401);
	const { accessToken } = getSessionCookies(event.cookies);
	const body = (await event.request.json()) as NoteRequest;

	try {
		const note = await apiFetch<NoteResponse>(`/api/notes/${event.params.id}`, {
			method: 'PUT',
			body,
			accessToken,
			fetch: event.fetch
		});
		return Response.json(note);
	} catch (err) {
		if (err instanceof ApiError) error(err.status, err.message);
		throw err;
	}
};

export const DELETE: RequestHandler = async (event) => {
	if (!event.locals.user) error(401);
	const { accessToken } = getSessionCookies(event.cookies);

	try {
		await apiFetch(`/api/notes/${event.params.id}`, {
			method: 'DELETE',
			accessToken,
			fetch: event.fetch
		});
		return new Response(null, { status: 204 });
	} catch (err) {
		if (err instanceof ApiError) error(err.status, err.message);
		throw err;
	}
};
