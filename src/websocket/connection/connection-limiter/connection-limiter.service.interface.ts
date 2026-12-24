import type { Duplex } from 'node:stream';
export interface IConnectionLimiterService {
	acquireByIp(clientIp: string, socket: Duplex): boolean;
	releaseByIp(clientIp: string, socket: Duplex): void;
	getIpConnectionCount(clientIp: string): number;
	acquireByUser(userId: number, socket: Duplex): boolean;
	releaseByUser(userId: number, socket: Duplex): void;
	getUserConnectionCount(userId: number): number;
	clear(): void;
}
