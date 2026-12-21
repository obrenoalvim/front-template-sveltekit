import * as m from '#lib/paraglide/messages.js';
import { ApiError } from './api-client';

/** Generic fallback translation for a Spring `error.code` — call sites override the codes they care about. */
export function genericApiErrorMessage(error: ApiError): string {
	switch (error.code) {
		case 'RATE_LIMITED':
			return m.error_rate_limited();
		case 'UNAUTHORIZED':
			return m.error_unauthorized();
		case 'FORBIDDEN':
			return m.error_forbidden();
		case 'NOT_FOUND':
			return m.error_not_found();
		default:
			return m.error_generic();
	}
}
