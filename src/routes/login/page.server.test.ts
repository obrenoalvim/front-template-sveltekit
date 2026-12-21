import { describe, expect, it, vi } from 'vitest';

vi.mock('#lib/server/api-client.ts', async (original) => ({
	...(await original<typeof import('#lib/server/api-client.ts')>()),
	apiFetch: vi.fn(async () => ({ accessToken: 'a', refreshToken: 'r' }))
}));
vi.mock('#lib/server/auth-cookies.ts', () => ({ setSessionCookies: vi.fn() }));

const { actions } = await import('./+page.server.ts');

function login(redirectTo: string | null) {
	const url = new URL('http://localhost/login');
	if (redirectTo !== null) url.searchParams.set('redirectTo', redirectTo);
	const body = new URLSearchParams({ email: 'a@example.com', password: 'a-long-password-123' });
	const request = new Request(url, { method: 'POST', body });
	return actions.default({ url, request, cookies: {}, fetch } as never);
}

describe('login redirect', () => {
	it.each([
		[null, '/'],
		['/notes?page=2', '/notes?page=2'],
		['//evil.example', '/'],
		['/\\\\evil.example', '/'],
		['https://evil.example/notes', '/']
	])('redirectTo %s goes to %s', async (redirectTo, location) => {
		await expect(login(redirectTo)).rejects.toMatchObject({ status: 303, location });
	});
});
