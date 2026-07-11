import { env } from '$lib/server/env';
import { locales, localizeHref } from '$lib/paraglide/runtime';
import type { RequestHandler } from './$types';

const PUBLIC_PATHS = ['/', '/login', '/register', '/forgot-password'];

export const GET: RequestHandler = () => {
	const urls = PUBLIC_PATHS.flatMap((path) =>
		locales.map((locale) => `${env.PUBLIC_APP_URL}${localizeHref(path, { locale })}`)
	);

	const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => `\t<url><loc>${url}</loc></url>`).join('\n')}
</urlset>
`;

	return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
};
