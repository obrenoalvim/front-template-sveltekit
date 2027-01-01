import type { RequestEvent } from '@sveltejs/kit';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const apiFetch = vi.hoisted(() => vi.fn());

vi.mock('#lib/server/api-client.ts', async (original) => ({
	...(await original<typeof import('#lib/server/api-client.ts')>()),
	apiFetch
}));

const { ApiError } = await import('#lib/server/api-client.ts');
const { resolveSession } = await import('./session.ts');

const jwt = (sub: string) =>
	`header.${Buffer.from(
		JSON.stringify({
			sub,
			email: `${sub}@example.com`,
			role: 'USER',
			exp: Math.floor(Date.now() / 1000) + 3600
		})
	).toString('base64url')}.signature`;

const apiError = (status: number) =>
	new ApiError(status, { error: { code: 'ERROR', message: 'failed', details: [] } });

function sessionEvent(refreshToken: string) {
	const cookies = {
		get: (name: string) => (name === 'refresh_token' ? refreshToken : undefined),
		set: vi.fn(),
		delete: vi.fn()
	};
	const locals = {} as App.Locals;
	const event = { cookies, fetch, locals } as unknown as RequestEvent;
	return { event, cookies, locals };
}

describe('resolveSession', () => {
	beforeEach(() => {
		vi.useFakeTimers();
		apiFetch.mockReset();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it('keeps the cookies when the API is unavailable during renewal', async () => {
		apiFetch.mockRejectedValueOnce(apiError(503));
		const { event, cookies, locals } = sessionEvent('refresh-503');

		await resolveSession(event);

		expect(cookies.delete).not.toHaveBeenCalled();
		expect(locals.user).toBeNull();
	});

	it('clears the cookies when the refresh token is rejected', async () => {
		apiFetch.mockRejectedValueOnce(apiError(401));
		const { event, cookies, locals } = sessionEvent('refresh-401');

		await resolveSession(event);

		expect(cookies.delete).toHaveBeenCalledTimes(2);
		expect(locals.user).toBeNull();
	});

	it('renews once for concurrent requests that share a refresh token', async () => {
		apiFetch.mockResolvedValueOnce({ accessToken: jwt('ana'), refreshToken: 'rotated-shared' });
		const first = sessionEvent('refresh-shared');
		const second = sessionEvent('refresh-shared');

		await Promise.all([resolveSession(first.event), resolveSession(second.event)]);

		expect(apiFetch).toHaveBeenCalledTimes(1);
		for (const { cookies, locals } of [first, second]) {
			expect(cookies.set).toHaveBeenCalledWith(
				'refresh_token',
				'rotated-shared',
				expect.anything()
			);
			expect(locals.user).toMatchObject({ id: 'ana' });
		}
	});

	it('reuses a successful renewal for 10 seconds', async () => {
		apiFetch.mockResolvedValueOnce({ accessToken: jwt('ana'), refreshToken: 'rotated-reuse' });
		await resolveSession(sessionEvent('refresh-reuse').event);

		const late = sessionEvent('refresh-reuse');
		await resolveSession(late.event);

		expect(apiFetch).toHaveBeenCalledTimes(1);
		expect(late.locals.user).toMatchObject({ id: 'ana' });

		vi.advanceTimersByTime(10_000);
		apiFetch.mockResolvedValueOnce({ accessToken: jwt('ana'), refreshToken: 'rotated-expired' });
		await resolveSession(sessionEvent('refresh-reuse').event);

		expect(apiFetch).toHaveBeenCalledTimes(2);
	});

	it('tries again after a failed renewal', async () => {
		apiFetch.mockRejectedValueOnce(apiError(503));
		await resolveSession(sessionEvent('refresh-retry').event);

		apiFetch.mockResolvedValueOnce({ accessToken: jwt('ana'), refreshToken: 'rotated-retry' });
		const retry = sessionEvent('refresh-retry');
		await resolveSession(retry.event);

		expect(apiFetch).toHaveBeenCalledTimes(2);
		expect(retry.locals.user).toMatchObject({ id: 'ana' });
	});
});
