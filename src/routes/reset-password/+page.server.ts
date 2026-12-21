import { redirect } from '@sveltejs/kit';
import { fail, message, superValidate } from 'sveltekit-superforms';
import { zod4 as zod } from 'sveltekit-superforms/adapters';
import { resetPasswordSchema } from '#lib/schemas.ts';
import * as m from '#lib/paraglide/messages.js';
import { apiFetch, ApiError } from '#lib/server/api-client.ts';
import { genericApiErrorMessage } from '#lib/server/api-error-message.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url }) => {
	const token = url.searchParams.get('token') ?? '';
	const form = await superValidate({ token }, zod(resetPasswordSchema()), { errors: false });
	return { form };
};

export const actions: Actions = {
	default: async (event) => {
		const form = await superValidate(event, zod(resetPasswordSchema()));
		if (!form.valid) return fail(400, { form });

		try {
			await apiFetch('/auth/reset-password', {
				method: 'POST',
				body: { token: form.data.token, newPassword: form.data.newPassword },
				fetch: event.fetch
			});
		} catch (error) {
			if (error instanceof ApiError && (error.status === 404 || error.status === 409)) {
				return message(
					form,
					{ status: 'error', text: m.reset_password_error() },
					{ status: error.status }
				);
			}
			return message(
				form,
				{ status: 'error', text: genericApiErrorMessage(error as ApiError) },
				{ status: 500 }
			);
		}

		redirect(303, '/login?resetSuccess=1');
	}
};
