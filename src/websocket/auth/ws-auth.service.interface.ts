import type { IncomingMessage } from 'node:http';

export interface WsAuthenticatedUser {
	userId: number;
	userName: string;
	role: 'USER' | 'ADMIN';
	authExpiresAt: number;
}

export interface IWsAuthService {
	authenticate(request: IncomingMessage): Promise<WsAuthenticatedUser>;
}
