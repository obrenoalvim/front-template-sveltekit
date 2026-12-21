import { redirect, type RequestHandler } from '@sveltejs/kit';
import { clearSessionCookies } from '#lib/server/auth-cookies.ts';

export const POST: RequestHandler = async ({ cookies }) => {
	clearSessionCookies(cookies);
	redirect(303, '/');
};
