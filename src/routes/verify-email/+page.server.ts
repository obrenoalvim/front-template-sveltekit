import { apiFetch, ApiError } from '#lib/server/api-client.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url, fetch }) => {
	const token = url.searchParams.get('token');
	if (!token) return { success: false };

	try {
		await apiFetch(`/auth/verify-email?token=${encodeURIComponent(token)}`, { fetch });
		return { success: true };
	} catch (error) {
		return { success: false, code: error instanceof ApiError ? error.code : 'INTERNAL_ERROR' };
	}
};
