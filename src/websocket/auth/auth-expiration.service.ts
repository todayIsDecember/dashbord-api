import { inject, injectable } from 'inversify';
import type { IAuthExpirationService } from './auth-expiration.service.interface';
import { TYPES } from '../../types';
import type { ILogger } from '../../logger/logger.interface';
import type { UserWebSocket } from '../websocket.types';

@injectable()
export class AuthExpirationService implements IAuthExpirationService {
	private readonly timers = new Map<UserWebSocket, NodeJS.Timeout>();
	constructor(@inject(TYPES.ILogger) private readonly logger: ILogger) {}

	public scheduleExpiration(connection: UserWebSocket): void {
		this.clearTimer(connection);
		const remainingTimeMs: number = connection.authExpiresAt - Date.now();
		if (remainingTimeMs <= 0) {
			this.expireConnection(connection);
			return;
		}
		const timer = setTimeout(() => {
			this.timers.delete(connection);
			this.expireConnection(connection);
		}, remainingTimeMs);
		this.timers.set(connection, timer);
	}

	public clearTimer(connection: UserWebSocket): void {
		const timer: NodeJS.Timeout | undefined = this.timers.get(connection);
		if (!timer) return;
		clearTimeout(timer);
		this.timers.delete(connection);
	}

	public clearAllTimers(): void {
		for (const timer of this.timers.values()) {
			clearTimeout(timer);
		}
		this.timers.clear();
	}
	private expireConnection(connection: UserWebSocket): void {
		this.logger.log(`[AUTH] Authentication expired for user ${connection.userId}`);
		connection.close(4001, 'Authentication expired');
	}
}
