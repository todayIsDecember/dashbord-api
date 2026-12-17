import type { JwtPayload } from 'jsonwebtoken';

export interface AccessJWTPayload extends JwtPayload {
	sub: string;
	role: 'USER' | 'ADMIN';
	type: 'ACCESS';
	exp: number;
}

export interface RefreshJWTPayload extends JwtPayload {
	sub: string;
	jti: string;
	type: 'REFRESH';
}

export interface AccessTokenInput {
	sub: string;
	role: 'USER' | 'ADMIN';
}

export interface RefreshTokenInput {
	sub: string;
}

export interface AccessTokenSigningPayload extends AccessTokenInput {
	type: 'ACCESS';
}
