import { defineConfig } from '@playwright/test';

const CI = !!process.env.CI;

export default defineConfig({
	// Serial: /auth/login and /auth/register are rate-limited (5 req/min/IP) on the backend,
	// so parallel workers would trip that limit and flake unrelated tests.
	workers: 1,
	webServer: {
		command: CI ? 'npm run build && npm run preview' : 'npm run dev',
		port: CI ? 4173 : 5173,
		reuseExistingServer: !CI
	},
	use: { baseURL: `http://localhost:${CI ? 4173 : 5173}` },
	testMatch: '**/*.e2e.{ts,js}'
});
