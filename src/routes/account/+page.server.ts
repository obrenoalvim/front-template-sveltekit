import { redirect } from '@sveltejs/kit';
import { fail, message, superValidate } from 'sveltekit-superforms';
import { zod4 as zod } from 'sveltekit-superforms/adapters';
import { changePasswordSchema } from '#lib/schemas.ts';
import * as m from '#lib/paraglide/messages.js';
import { apiFetch, ApiError } from '#lib/server/api-client.ts';
import { clearSessionCookies, getSessionCookies } from '#lib/server/auth-cookies.ts';
import { genericApiErrorMessage } from '#lib/server/api-error-message.ts';
import { requireUser } from '#lib/server/require-user.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	requireUser(event);
	return { form: await superValidate(zod(changePasswordSchema())) };
};

export const actions: Actions = {
	changePassword: async (event) => {
		requireUser(event);
		const form = await superValidate(event, zod(changePasswordSchema()));
		if (!form.valid) return fail(400, { form });

		const { accessToken } = getSessionCookies(event.cookies);
		try {
			await apiFetch('/account/password', {
				method: 'PATCH',
				body: {
					currentPassword: form.data.currentPassword,
					newPassword: form.data.newPassword
				},
				accessToken,
				fetch: event.fetch
			});
		} catch (error) {
			return message(
				form,
				{ status: 'error', text: genericApiErrorMessage(error as ApiError) },
				{ status: 400 }
			);
		}

		return message(form, { status: 'success', text: m.account_change_password_success() });
	},

	deleteAccount: async (event) => {
		requireUser(event);
		const { accessToken } = getSessionCookies(event.cookies);

		try {
			await apiFetch('/account', { method: 'DELETE', accessToken, fetch: event.fetch });
		} catch (error) {
			return fail(400, { deleteError: genericApiErrorMessage(error as ApiError) });
		}
		clearSessionCookies(event.cookies);
		redirect(303, '/');
	}
};
