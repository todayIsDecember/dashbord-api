import { inject, injectable } from 'inversify';
import type { IConnectionLimiterService } from './connection-limiter.service.interface';
import type { Duplex } from 'node:stream';
import { TYPES } from '../../../types';
import type { IConfigService } from '../../../config/config.service.interface';

@injectable()
export class ConnectionLimiterService implements IConnectionLimiterService {
	private readonly ipConnections = new Map<string, Set<Duplex>>();
	private readonly maxConnectionsPerIp: number;

	private readonly userConnections = new Map<number, Set<Duplex>>();
	private readonly maxConnectionsPerUser: number;
	constructor(@inject(TYPES.IConfigService) private readonly configService: IConfigService) {
		const maxConnectionsPerIp = Number(this.configService.get('MAX_CONNECTIONS_PER_IP'));
		if (!Number.isSafeInteger(maxConnectionsPerIp) || maxConnectionsPerIp <= 0) {
			throw new Error('Invalid MAX_CONNECTIONS_PER_IP configuration');
		}
		const maxConnectionsPerUser = Number(this.configService.get('MAX_CONNECTIONS_PER_USER'));
		if (!Number.isSafeInteger(maxConnectionsPerUser) || maxConnectionsPerUser <= 0) {
			throw new Error('Invalid MAX_CONNECTIONS_PER_USER configuration');
		}

		this.maxConnectionsPerIp = maxConnectionsPerIp;
		this.maxConnectionsPerUser = maxConnectionsPerUser;
	}

	private acquire<K extends string | number>(
		registry: Map<K, Set<Duplex>>,
		key: K,
		socket: Duplex,
		maxConnections: number,
	): boolean {
		let sockets = registry.get(key);
		if (!sockets) {
			sockets = new Set<Duplex>();
			registry.set(key, sockets);
		}
		if (sockets.has(socket)) return true;
		if (sockets.size >= maxConnections) return false;
		sockets.add(socket);
		return true;
	}

	public acquireByIp(clientIp: string, socket: Duplex): boolean {
		return this.acquire(this.ipConnections, clientIp, socket, this.maxConnectionsPerIp);
	}

	public acquireByUser(userId: number, socket: Duplex): boolean {
		return this.acquire(this.userConnections, userId, socket, this.maxConnectionsPerUser);
	}

	private release<K extends string | number>(
		registry: Map<K, Set<Duplex>>,
		key: K,
		socket: Duplex,
	): void {
		const sockets = registry.get(key);
		if (!sockets) return;
		sockets.delete(socket);
		if (sockets.size === 0) registry.delete(key);
	}

	public releaseByIp(clientIp: string, socket: Duplex): void {
		this.release(this.ipConnections, clientIp, socket);
	}

	public releaseByUser(userId: number, socket: Duplex): void {
		this.release(this.userConnections, userId, socket);
	}

	public getIpConnectionCount(clientIp: string): number {
		return this.ipConnections.get(clientIp)?.size ?? 0;
	}

	public getUserConnectionCount(userId: number): number {
		return this.userConnections.get(userId)?.size ?? 0;
	}

	public clear(): void {
		this.ipConnections.clear();
		this.userConnections.clear();
	}
}
