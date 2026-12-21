import { z } from 'zod';
import * as m from '#lib/paraglide/messages.js';

// Schemas read Paraglide messages at call time so validation errors come back
// in the request's locale (functions, not module-level constants).

const email = () => z.email(m.validation_email());
const password = () => z.string().min(8, m.validation_min_length({ min: 8 }));
const requiredString = () => z.string().min(1, m.validation_required());

export const loginSchema = () =>
	z.object({
		email: email(),
		password: requiredString()
	});

export const registerSchema = () =>
	z.object({
		email: email(),
		password: password()
	});

export const forgotPasswordSchema = () =>
	z.object({
		email: email()
	});

export const resetPasswordSchema = () =>
	z
		.object({
			token: requiredString(),
			newPassword: password(),
			confirmPassword: requiredString()
		})
		.refine((data) => data.newPassword === data.confirmPassword, {
			error: m.validation_passwords_must_match(),
			path: ['confirmPassword']
		});

export const changePasswordSchema = () =>
	z
		.object({
			currentPassword: requiredString(),
			newPassword: password(),
			confirmPassword: requiredString()
		})
		.refine((data) => data.newPassword === data.confirmPassword, {
			error: m.validation_passwords_must_match(),
			path: ['confirmPassword']
		});

export const noteSchema = () =>
	z.object({
		title: requiredString().max(255),
		content: requiredString()
	});

export type LoginSchema = z.infer<ReturnType<typeof loginSchema>>;
export type RegisterSchema = z.infer<ReturnType<typeof registerSchema>>;
export type ForgotPasswordSchema = z.infer<ReturnType<typeof forgotPasswordSchema>>;
export type ResetPasswordSchema = z.infer<ReturnType<typeof resetPasswordSchema>>;
export type ChangePasswordSchema = z.infer<ReturnType<typeof changePasswordSchema>>;
export type NoteSchema = z.infer<ReturnType<typeof noteSchema>>;
