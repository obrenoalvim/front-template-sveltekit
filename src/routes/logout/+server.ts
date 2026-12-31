import { redirect, type RequestHandler } from '@sveltejs/kit';
import { apiFetch } from '#lib/server/api-client.ts';
import { clearSessionCookies, getSessionCookies } from '#lib/server/auth-cookies.ts';

export const POST: RequestHandler = async ({ cookies, fetch }) => {
	const { refreshToken } = getSessionCookies(cookies);
	if (refreshToken) {
		await apiFetch('/auth/logout', { method: 'POST', body: { refreshToken }, fetch }).catch(
			() => undefined
		);
	}
	clearSessionCookies(cookies);
	redirect(303, '/');
};
