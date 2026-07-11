import { env } from '$lib/server/env';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = () => {
	const body = `User-agent: *\nAllow: /\n\nSitemap: ${env.PUBLIC_APP_URL}/sitemap.xml\n`;
	return new Response(body, { headers: { 'Content-Type': 'text/plain' } });
};
