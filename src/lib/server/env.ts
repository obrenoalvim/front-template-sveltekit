import { z } from 'zod';
import { env as privateEnv } from '$env/dynamic/private';
import { env as publicEnv } from '$env/dynamic/public';

const optionalUrl = (fallback: string) =>
	z.preprocess((v) => (v === '' ? undefined : v), z.url().default(fallback));

const schema = z.object({
	SPRING_API_URL: optionalUrl('http://localhost:8081'),
	PUBLIC_APP_URL: optionalUrl('http://localhost:5173')
});

export const env = schema.parse({
	SPRING_API_URL: privateEnv.SPRING_API_URL,
	PUBLIC_APP_URL: publicEnv.PUBLIC_APP_URL
});
