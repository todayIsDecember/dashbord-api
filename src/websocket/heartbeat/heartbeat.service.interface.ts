import type { UserWebSocket } from '../websocket.types';

export interface IHeartbeatService {
	start(): void;
	stop(): void;
	handlePong(client: UserWebSocket): void;
}
