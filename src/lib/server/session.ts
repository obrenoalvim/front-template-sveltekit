import type { RequestEvent } from '@sveltejs/kit';
import { dev } from '$app/environment';
import { apiFetch, ApiError } from './api-client';
import {
	getSessionCookies,
	setSessionCookies,
	clearSessionCookies,
	decodeAccessToken
} from './auth-cookies';
import type { TokenResponse } from './spring-types';

/** Resolves `event.locals.user` from the session cookies, silently refreshing an expired access token. */
export async function resolveSession(event: RequestEvent) {
	const { accessToken, refreshToken } = getSessionCookies(event.cookies);

	if (accessToken) {
		const claims = decodeAccessToken(accessToken);
		if (claims) {
			event.locals.user = { id: claims.sub, email: claims.email, role: claims.role };
			return;
		}
	}

	if (!refreshToken) {
		event.locals.user = null;
		return;
	}

	try {
		const tokens = await apiFetch<TokenResponse>('/auth/refresh', {
			method: 'POST',
			body: { refreshToken },
			fetch: event.fetch
		});
		setSessionCookies(event.cookies, tokens, !dev);
		const claims = decodeAccessToken(tokens.accessToken);
		event.locals.user = claims ? { id: claims.sub, email: claims.email, role: claims.role } : null;
	} catch (error) {
		if (error instanceof ApiError) clearSessionCookies(event.cookies);
		event.locals.user = null;
	}
}
