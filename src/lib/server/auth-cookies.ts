import type { Cookies } from '@sveltejs/kit';
import type { AccessTokenClaims, TokenResponse } from './spring-types';

const ACCESS_COOKIE = 'access_token';
const REFRESH_COOKIE = 'refresh_token';
const REFRESH_MAX_AGE = 60 * 60 * 24 * 30; // 30 days, matches JWT_REFRESH_TTL_DAYS default

export function setSessionCookies(cookies: Cookies, tokens: TokenResponse, secure: boolean) {
	const base = { path: '/', httpOnly: true, sameSite: 'lax', secure } as const;
	cookies.set(ACCESS_COOKIE, tokens.accessToken, base);
	cookies.set(REFRESH_COOKIE, tokens.refreshToken, { ...base, maxAge: REFRESH_MAX_AGE });
}

export function clearSessionCookies(cookies: Cookies) {
	cookies.delete(ACCESS_COOKIE, { path: '/' });
	cookies.delete(REFRESH_COOKIE, { path: '/' });
}

export function getSessionCookies(cookies: Cookies) {
	return {
		accessToken: cookies.get(ACCESS_COOKIE),
		refreshToken: cookies.get(REFRESH_COOKIE)
	};
}

/**
 * Decodes the JWT payload without verifying the signature. Safe here only because it's used
 * for UI hints (email/role display, expiry check) — every real authorization decision is
 * re-checked by back-template-spring itself when the token is forwarded as a bearer header.
 */
export function decodeAccessToken(token: string): AccessTokenClaims | null {
	try {
		const payload = token.split('.')[1];
		const json = Buffer.from(payload, 'base64url').toString('utf8');
		const claims = JSON.parse(json) as AccessTokenClaims;
		return claims.exp * 1000 > Date.now() ? claims : null;
	} catch {
		return null;
	}
}
