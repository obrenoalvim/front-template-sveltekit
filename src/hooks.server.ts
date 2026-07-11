import type { Handle, HandleServerError } from '@sveltejs/kit';
import { sequence } from '@sveltejs/kit/hooks';
import { getTextDirection } from '$lib/paraglide/runtime';
import { paraglideMiddleware } from '$lib/paraglide/server';
import { resolveSession } from '$lib/server/session';
import { logger } from '$lib/server/logger';

const handleParaglide: Handle = ({ event, resolve }) =>
	paraglideMiddleware(event.request, ({ request, locale }) => {
		event.request = request;

		return resolve(event, {
			transformPageChunk: ({ html }) =>
				html
					.replace('%paraglide.lang%', locale)
					.replace('%paraglide.dir%', getTextDirection(locale))
		});
	});

const handleAuth: Handle = async ({ event, resolve }) => {
	await resolveSession(event);
	return resolve(event);
};

const handleLogging: Handle = async ({ event, resolve }) => {
	const start = Date.now();
	const response = await resolve(event);
	logger.info(
		{
			method: event.request.method,
			path: event.url.pathname,
			status: response.status,
			ms: Date.now() - start
		},
		'request'
	);
	return response;
};

export const handle: Handle = sequence(handleParaglide, handleAuth, handleLogging);

export const handleError: HandleServerError = ({ error, event }) => {
	logger.error({ err: error, path: event.url.pathname }, 'unhandled error');
	return { message: 'Internal error' };
};
