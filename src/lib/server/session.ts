import type { RequestEvent } from '@sveltejs/kit';
import { dev } from '$app/env';
import { apiFetch, ApiError } from './api-client';
import {
	getSessionCookies,
	setSessionCookies,
	clearSessionCookies,
	decodeAccessToken
} from './auth-cookies';
import type { TokenResponse } from './spring-types';

const renewals = new Map<string, Promise<TokenResponse>>();

function renewTokens(refreshToken: string, fetchImpl: typeof fetch) {
	const pending = renewals.get(refreshToken);
	if (pending) return pending;

	const renewal = apiFetch<TokenResponse>('/auth/refresh', {
		method: 'POST',
		body: { refreshToken },
		fetch: fetchImpl
	});
	renewals.set(refreshToken, renewal);
	renewal.then(
		() => {
			setTimeout(() => renewals.delete(refreshToken), 10_000).unref();
		},
		() => renewals.delete(refreshToken)
	);
	return renewal;
}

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
		const tokens = await renewTokens(refreshToken, event.fetch);
		setSessionCookies(event.cookies, tokens, !dev);
		const claims = decodeAccessToken(tokens.accessToken);
		event.locals.user = claims ? { id: claims.sub, email: claims.email, role: claims.role } : null;
	} catch (error) {
		if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
			clearSessionCookies(event.cookies);
		}
		event.locals.user = null;
	}
}
