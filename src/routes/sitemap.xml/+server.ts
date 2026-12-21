import { env } from '#lib/server/env.ts';
import { locales, localizeHref } from '#lib/paraglide/runtime.js';
import type { RequestHandler } from './$types';

const PUBLIC_PATHS = ['/', '/login', '/register', '/forgot-password'];

export const GET: RequestHandler = () => {
	const urls = PUBLIC_PATHS.flatMap((path) =>
		locales.map((locale) => {
			const localized = localizeHref(path, { locale });
			// SvelteKit's default trailingSlash mode redirects "/pt/" -> "/pt"; list the
			// canonical (post-redirect) URL directly so crawlers don't take the extra hop.
			const normalized =
				localized !== '/' && localized.endsWith('/') ? localized.slice(0, -1) : localized;
			return `${env.PUBLIC_APP_URL}${normalized}`;
		})
	);

	const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => `\t<url><loc>${url}</loc></url>`).join('\n')}
</urlset>
`;

	return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
};
