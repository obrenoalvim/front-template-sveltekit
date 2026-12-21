import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	SPRING_API_URL: { schema: (input) => input },
	PUBLIC_APP_URL: { public: true, schema: (input) => input },
	LOG_LEVEL: { schema: (input) => input }
});
