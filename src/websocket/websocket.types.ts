import type WebSocket from 'ws';
export interface UserWebSocker extends WebSocket {
	userId: number;
	userName: string;
	isAlive: boolean;
	joinedRoomIds: Set<number>;
}
