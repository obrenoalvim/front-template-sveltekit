import pino from 'pino';
import { dev } from '$app/environment';
import { env as privateEnv } from '$env/dynamic/private';

export const logger = pino({
	level: privateEnv.LOG_LEVEL || (dev ? 'debug' : 'info'),
	transport: dev ? { target: 'pino-pretty', options: { colorize: true } } : undefined
});
