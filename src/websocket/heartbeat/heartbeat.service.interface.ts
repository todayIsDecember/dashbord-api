import type { UserWebSocker } from '../websocket.types';

export interface IHeartbeatService {
	start(): void;
	stop(): void;
	handlePong(client: UserWebSocker): void;
}
