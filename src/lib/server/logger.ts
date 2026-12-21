import pino from 'pino';
import { dev } from '$app/env';
import { LOG_LEVEL } from '$app/env/private';

export const logger = pino({
	level: LOG_LEVEL || (dev ? 'debug' : 'info'),
	transport: dev ? { target: 'pino-pretty', options: { colorize: true } } : undefined
});
