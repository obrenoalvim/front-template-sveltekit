export type TokenResponse = {
	accessToken: string;
	refreshToken: string;
};

export type NoteRequest = {
	title: string;
	content: string;
};

export type NoteResponse = {
	id: string;
	title: string;
	content: string;
	createdAt: string;
	updatedAt: string;
};

export type UserSummaryResponse = {
	id: string;
	email: string;
	role: 'USER' | 'ADMIN';
};

export type AccessTokenClaims = {
	sub: string;
	email: string;
	role: 'USER' | 'ADMIN';
	type: 'access';
	iat: number;
	exp: number;
};
