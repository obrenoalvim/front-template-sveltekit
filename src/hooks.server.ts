import { sequence, type Handle, type HandleServerError } from '@sveltejs/kit/hooks';
import { getTextDirection } from '#lib/paraglide/runtime.js';
import { paraglideMiddleware } from '#lib/paraglide/server.js';
import { resolveSession } from '#lib/server/session.ts';
import { logger } from '#lib/server/logger.ts';

const handleParaglide: Handle = ({ event, resolve }) =>
	paraglideMiddleware(event.request, ({ locale }) =>
		resolve(event, {
			transformPageChunk: ({ html }) =>
				html
					.replace('%paraglide.lang%', locale)
					.replace('%paraglide.dir%', getTextDirection(locale))
		})
	);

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

export const handleError: HandleServerError = ({ kind, error, event }) => {
	if (kind === 'app' || kind === 'framework') return error;
	logger.error({ err: error, path: event.url.pathname }, 'unhandled error');
	return { message: 'Internal error' };
};
