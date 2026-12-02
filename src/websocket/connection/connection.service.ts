import { inject, injectable } from 'inversify';
import type { IConnectionService } from './connection.service.interface';
import type { UserWebSocker } from '../websocket.types';
import { TYPES } from '../../types';
import type { ILogger } from '../../logger/logger.interface';
import WebSocket from 'ws';

@injectable()
export class ConnectionService implements IConnectionService {
	private readonly connections = new Map<number, Set<UserWebSocker>>();
	constructor(@inject(TYPES.ILogger) private readonly logger: ILogger) {}

	/**
	 * Реєструє нове WebSocket-з'єднання користувача.
	 */
	public registerConnection(socket: WebSocket, userId: number, userName: string): UserWebSocker {
		const client: UserWebSocker = Object.assign(socket, {
			userId,
			userName,
			isAlive: true,
			joinedRoomIds: new Set<number>(),
		});
		let userConnections = this.connections.get(userId);
		if (!userConnections) {
			userConnections = new Set<UserWebSocker>();
			this.connections.set(userId, userConnections);
		}
		userConnections.add(client);
		this.logger.log(`користувач ${userId} приєднався. З'єднань: ${userConnections.size}`);
		return client;
	}

	public unregisterConnection(client: UserWebSocker): void {
		const { userId } = client;
		const userConnections = this.connections.get(userId);
		if (!userConnections) return;
		const removed = userConnections.delete(client);
		if (!removed) return;
		if (userConnections.size === 0) {
			this.connections.delete(userId);
		}
		this.logger.log(`користувач ${userId} від'єднався. Активні з'єднання: ${userConnections.size}`);
	}
	public getUserConnection(userId: number): ReadonlySet<UserWebSocker> {
		const result = new Set<UserWebSocker>();
		const userConnections = this.connections.get(userId);
		if (!userConnections) return result;
		for (const client of userConnections) {
			if (client.readyState === WebSocket.OPEN) {
				result.add(client);
			}
		}
		return result;
	}

	public getAllConnections(): ReadonlySet<UserWebSocker> {
		const result = new Set<UserWebSocker>();
		for (const userConnections of this.connections.values()) {
			for (const client of userConnections) {
				result.add(client);
			}
		}
		return result;
	}
	public isUserOnline(userId: number): boolean {
		const userConnections = this.connections.get(userId);
		if (!userConnections) return false;
		for (const client of userConnections) {
			if (client.readyState === WebSocket.OPEN) {
				return true;
			}
		}
		return false;
	}

	public getOnlineUsersCount(): number {
		let count = 0;
		for (const userId of this.connections.keys()) {
			if (this.isUserOnline(userId)) {
				count++;
			}
		}
		return count;
	}

	public getConnectionsCount(): number {
		let count = 0;
		for (const userConnections of this.connections.values()) {
			for (const client of userConnections) {
				if (client.readyState === WebSocket.OPEN) {
					count++;
				}
			}
		}
		return count;
	}
}
