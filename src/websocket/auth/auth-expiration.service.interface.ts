import type { UserWebSocket } from '../websocket.types';

export interface IAuthExpirationService {
	scheduleExpiration(connection: UserWebSocket): void;
	clearTimer(connection: UserWebSocket): void;
	clearAllTimers(): void;
}
