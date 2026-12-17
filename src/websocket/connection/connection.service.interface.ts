import type WebSocket from 'ws';
import type { UserWebSocket } from '../websocket.types';
import type { WsAuthenticatedUser } from '../auth/ws-auth.service.interface';
/**
 * Контракт сервісу управління WebSocket-з'єднаннями.
 *
 * Відповідає за реєстрацію, видалення та пошук
 * активних з'єднань користувачів.
 */
export interface IConnectionService {
	registerConnection(socket: WebSocket, user: WsAuthenticatedUser): UserWebSocket;
	unregisterConnection(client: UserWebSocket): void;
	getUserConnection(userId: number): ReadonlySet<UserWebSocket>;
	getAllConnections(): ReadonlySet<UserWebSocket>;
	isUserOnline(userId: number): boolean;
	getOnlineUsersCount(): number;
	getConnectionsCount(): number;
}
