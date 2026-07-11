import { describe, expect, it } from 'vitest';
import { loginSchema, noteSchema, resetPasswordSchema } from './schemas';

describe('loginSchema', () => {
	it('rejects an invalid email', () => {
		const result = loginSchema().safeParse({ email: 'not-an-email', password: 'x' });
		expect(result.success).toBe(false);
	});

	it('accepts a valid login payload', () => {
		const result = loginSchema().safeParse({ email: 'a@b.com', password: 'secret' });
		expect(result.success).toBe(true);
	});
});

describe('resetPasswordSchema', () => {
	it('rejects mismatched passwords', () => {
		const result = resetPasswordSchema().safeParse({
			token: 't',
			newPassword: 'password1',
			confirmPassword: 'password2'
		});
		expect(result.success).toBe(false);
	});

	it('accepts matching passwords', () => {
		const result = resetPasswordSchema().safeParse({
			token: 't',
			newPassword: 'password1',
			confirmPassword: 'password1'
		});
		expect(result.success).toBe(true);
	});
});

describe('noteSchema', () => {
	it('rejects an empty title', () => {
		const result = noteSchema().safeParse({ title: '', content: 'body' });
		expect(result.success).toBe(false);
	});

	it('rejects a title over 255 characters', () => {
		const result = noteSchema().safeParse({ title: 'x'.repeat(256), content: 'body' });
		expect(result.success).toBe(false);
	});
});
