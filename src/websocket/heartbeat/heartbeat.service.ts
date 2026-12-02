import { inject, injectable } from 'inversify';
import type { IHeartbeatService } from './heartbeat.service.interface';
import { TYPES } from '../../types';
import type { ILogger } from '../../logger/logger.interface';
import type { IConnectionService } from '../connection/connection.service.interface';
import type { UserWebSocker } from '../websocket.types';

@injectable()
export class HeartbeatService implements IHeartbeatService {
	private readonly heartbeatIntervalMs = 30_000;
	private interval: NodeJS.Timeout | null = null;
	constructor(
		@inject(TYPES.ILogger) private readonly logger: ILogger,
		@inject(TYPES.IConnectionsService) private readonly connectionService: IConnectionService,
	) {}

	public start(): void {
		// Захищаємося від повторного запуску таймера.
		if (this.interval !== null) {
			return;
		}
		this.interval = setInterval(() => {
			this.checkConnections();
		}, this.heartbeatIntervalMs);
		this.logger.log('Heartbeat service started');
	}

	public stop(): void {
		if (this.interval === null) return;
		clearInterval(this.interval);
		this.interval = null;
		this.logger.log('Heartbeat service stopped');
	}

	public handlePong(client: UserWebSocker): void {
		client.isAlive = true;
	}

	private checkConnections(): void {
		const connections = this.connectionService.getAllConnections();
		for (const client of connections) {
			if (client.readyState !== WebSocket.OPEN) {
				continue;
			}
			if (!client.isAlive) {
				this.logger.log(`User ${client.userId}: heartbeat timeout`);
				client.terminate();
				continue;
			}
			client.isAlive = false;
			client.ping();
		}
	}
}
