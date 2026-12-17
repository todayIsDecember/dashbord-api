import { inject, injectable } from 'inversify';
import type { IConnectionService } from './connection.service.interface';
import type { UserWebSocket } from '../websocket.types';
import { TYPES } from '../../types';
import type { ILogger } from '../../logger/logger.interface';
import WebSocket from 'ws';
import type { WsAuthenticatedUser } from '../auth/ws-auth.service.interface';

@injectable()
export class ConnectionService implements IConnectionService {
	private readonly connections = new Map<number, Set<UserWebSocket>>();
	constructor(@inject(TYPES.ILogger) private readonly logger: ILogger) {}

	/**
	 * Реєструє нове WebSocket-з'єднання користувача.
	 */
	public registerConnection(socket: WebSocket, user: WsAuthenticatedUser): UserWebSocket {
		const client: UserWebSocket = Object.assign(socket, {
			userId: user.userId,
			userName: user.userName,
			role: user.role,
			authExpiresAt: user.authExpiresAt,
			isAlive: true,
			joinedRoomIds: new Set<number>(),
		});
		let userConnections = this.connections.get(user.userId);
		if (!userConnections) {
			userConnections = new Set<UserWebSocket>();
			this.connections.set(user.userId, userConnections);
		}
		userConnections.add(client);
		this.logger.log(
			`User ${client.userName} connected. ` +
				`User connections: ${userConnections.size}. ` +
				`Total connections: ${this.getConnectionsCount()}`,
		);
		return client;
	}

	public unregisterConnection(client: UserWebSocket): void {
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
	public getUserConnection(userId: number): ReadonlySet<UserWebSocket> {
		const result = new Set<UserWebSocket>();
		const userConnections = this.connections.get(userId);
		if (!userConnections) return result;
		for (const client of userConnections) {
			if (client.readyState === WebSocket.OPEN) {
				result.add(client);
			}
		}
		return result;
	}

	public getAllConnections(): ReadonlySet<UserWebSocket> {
		const result = new Set<UserWebSocket>();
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
