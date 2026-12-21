import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import * as m from '#lib/paraglide/messages.js';
import type { RequestHandler } from './$types';

let fontPromise: Promise<ArrayBuffer> | undefined;

function loadFont(fetchImpl: typeof fetch) {
	// Fetched through the app's own static assets so it resolves the same way in dev and after
	// the adapter-node build (no filesystem-path guessing across build output layouts).
	fontPromise ??= fetchImpl('/fonts/Roboto-Bold.woff').then((r) => r.arrayBuffer());
	return fontPromise;
}

export const GET: RequestHandler = async ({ url, fetch }) => {
	const title = url.searchParams.get('title') ?? m.app_name();
	const font = await loadFont(fetch);

	const svg = await satori(
		{
			type: 'div',
			props: {
				style: {
					display: 'flex',
					width: '100%',
					height: '100%',
					flexDirection: 'column',
					justifyContent: 'center',
					padding: '80px',
					backgroundColor: '#0a0a0a',
					color: '#fafafa',
					fontFamily: 'Roboto'
				},
				children: {
					type: 'div',
					props: { style: { fontSize: 64, fontWeight: 700 }, children: title }
				}
			}
		},
		{
			width: 1200,
			height: 630,
			fonts: [{ name: 'Roboto', data: font, weight: 700, style: 'normal' }]
		}
	);

	const png = new Resvg(svg).render().asPng();

	return new Response(new Uint8Array(png), {
		headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=86400' }
	});
};
