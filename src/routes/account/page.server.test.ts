import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '#lib/server/api-client.ts';
import { genericApiErrorMessage } from '#lib/server/api-error-message.ts';

const apiFetch = vi.hoisted(() => vi.fn());

vi.mock('#lib/server/api-client.ts', async (original) => ({
	...(await original<typeof import('#lib/server/api-client.ts')>()),
	apiFetch
}));
vi.mock('#lib/server/require-user.ts', () => ({ requireUser: vi.fn() }));

const { actions } = await import('./+page.server');

function deleteEvent() {
	const cookies = { get: vi.fn(() => 'token'), set: vi.fn(), delete: vi.fn() };
	return { cookies, event: { cookies, fetch } as never };
}

describe('deleteAccount', () => {
	it('returns the error and keeps the session when the API fails', async () => {
		const error = new ApiError(503, {
			error: { code: 'UNAVAILABLE', message: 'down', details: [] }
		});
		apiFetch.mockRejectedValueOnce(error);
		const { cookies, event } = deleteEvent();

		const result = await actions.deleteAccount(event);

		expect(result).toMatchObject({
			status: 400,
			data: { deleteError: genericApiErrorMessage(error) }
		});
		expect(cookies.delete).not.toHaveBeenCalled();
	});

	it('clears the session and redirects home when the account is deleted', async () => {
		apiFetch.mockResolvedValueOnce(undefined);
		const { cookies, event } = deleteEvent();

		await expect(actions.deleteAccount(event)).rejects.toMatchObject({
			status: 303,
			location: '/'
		});
		expect(cookies.delete).toHaveBeenCalled();
	});
});
