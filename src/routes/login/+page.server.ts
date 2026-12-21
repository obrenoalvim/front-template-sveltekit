import { redirect } from '@sveltejs/kit';
import { fail, message, superValidate } from 'sveltekit-superforms';
import { zod4 as zod } from 'sveltekit-superforms/adapters';
import { dev } from '$app/env';
import { loginSchema } from '#lib/schemas.ts';
import * as m from '#lib/paraglide/messages.js';
import { apiFetch, ApiError } from '#lib/server/api-client.ts';
import { setSessionCookies } from '#lib/server/auth-cookies.ts';
import { genericApiErrorMessage } from '#lib/server/api-error-message.ts';
import type { TokenResponse } from '#lib/server/spring-types.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	return { form: await superValidate(zod(loginSchema())) };
};

export const actions: Actions = {
	default: async (event) => {
		const form = await superValidate(event, zod(loginSchema()));
		if (!form.valid) return fail(400, { form });

		try {
			const tokens = await apiFetch<TokenResponse>('/auth/login', {
				method: 'POST',
				body: form.data,
				fetch: event.fetch
			});
			setSessionCookies(event.cookies, tokens, !dev);
		} catch (error) {
			if (error instanceof ApiError && error.status === 401) {
				return message(
					form,
					{ status: 'error', text: m.login_error_invalid_credentials() },
					{ status: 401 }
				);
			}
			return message(
				form,
				{ status: 'error', text: genericApiErrorMessage(error as ApiError) },
				{ status: 500 }
			);
		}

		const target = new URL(event.url.searchParams.get('redirectTo') ?? '/', event.url);
		redirect(303, target.origin === event.url.origin ? target.pathname + target.search : '/');
	}
};
