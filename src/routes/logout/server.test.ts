import { describe, expect, it, vi } from 'vitest';

const apiFetch = vi.hoisted(() => vi.fn());

vi.mock('#lib/server/api-client.ts', async (original) => ({
	...(await original<typeof import('#lib/server/api-client.ts')>()),
	apiFetch
}));

const { POST } = await import('./+server.ts');

describe('logout', () => {
	it.each([
		['the API answers', () => Promise.resolve()],
		['the API is down', () => Promise.reject(new TypeError('fetch failed'))]
	])('revokes the refresh token and clears the cookies when %s', async (_case, answer) => {
		apiFetch.mockReset().mockImplementationOnce(answer);
		const cookies = { get: (name: string) => `${name}-value`, delete: vi.fn() };

		await expect(POST({ cookies, fetch } as never)).rejects.toMatchObject({
			status: 303,
			location: '/'
		});

		expect(apiFetch).toHaveBeenCalledWith(
			'/auth/logout',
			expect.objectContaining({ body: { refreshToken: 'refresh_token-value' } })
		);
		expect(cookies.delete).toHaveBeenCalledTimes(2);
	});
});
