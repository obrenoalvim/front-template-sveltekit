import { z } from 'zod';
import { SPRING_API_URL } from '$app/env/private';
import { PUBLIC_APP_URL } from '$app/env/public';

const optionalUrl = (fallback: string) =>
	z.preprocess((v) => (v === '' ? undefined : v), z.url().default(fallback));

const schema = z.object({
	SPRING_API_URL: optionalUrl('http://localhost:8081'),
	PUBLIC_APP_URL: optionalUrl('http://localhost:5173')
});

export const env = schema.parse({ SPRING_API_URL, PUBLIC_APP_URL });
