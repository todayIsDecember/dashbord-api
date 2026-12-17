import type WebSocket from 'ws';
export interface UserWebSocket extends WebSocket {
	userId: number;
	userName: string;
	role: 'USER' | 'ADMIN';
	authExpiresAt: number;
	isAlive: boolean;
	joinedRoomIds: Set<number>;
}
