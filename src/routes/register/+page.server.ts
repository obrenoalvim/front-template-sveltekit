import { fail, message, superValidate } from 'sveltekit-superforms';
import { zod4 as zod } from 'sveltekit-superforms/adapters';
import { registerSchema } from '#lib/schemas.ts';
import * as m from '#lib/paraglide/messages.js';
import { apiFetch, ApiError } from '#lib/server/api-client.ts';
import { genericApiErrorMessage } from '#lib/server/api-error-message.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	return { form: await superValidate(zod(registerSchema())) };
};

export const actions: Actions = {
	default: async (event) => {
		const form = await superValidate(event, zod(registerSchema()));
		if (!form.valid) return fail(400, { form });

		try {
			await apiFetch('/auth/register', { method: 'POST', body: form.data, fetch: event.fetch });
		} catch (error) {
			if (error instanceof ApiError && error.status === 409) {
				return message(
					form,
					{ status: 'error', text: m.register_error_conflict() },
					{ status: 409 }
				);
			}
			return message(
				form,
				{ status: 'error', text: genericApiErrorMessage(error as ApiError) },
				{ status: 500 }
			);
		}

		return message(form, { status: 'success', text: m.register_success() });
	}
};
