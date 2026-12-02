import type WebSocket from 'ws';
import type { UserWebSocker } from '../websocket.types';
/**
 * Контракт сервісу управління WebSocket-з'єднаннями.
 *
 * Відповідає за реєстрацію, видалення та пошук
 * активних з'єднань користувачів.
 */
export interface IConnectionService {
	registerConnection(socket: WebSocket, userId: number, userName: string): UserWebSocker;
	unregisterConnection(client: UserWebSocker): void;
	getUserConnection(userId: number): ReadonlySet<UserWebSocker>;
	getAllConnections(): ReadonlySet<UserWebSocker>;
	isUserOnline(userId: number): boolean;
	getOnlineUsersCount(): number;
	getConnectionsCount(): number;
}
