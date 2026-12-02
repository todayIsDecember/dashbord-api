import type { Server } from 'node:http';
/**
 * Контракт головного WebSocket-сервісу.
 *
 * Відповідає за управління життєвим циклом
 * WebSocket-сервера.
 *
 * Завдяки цьому інтерфейсу клас App не залежить
 * від конкретної реалізації WebSocketService.
 */
export interface IWebSocketService {
	/**
	 * Ініціалізує WebSocket-сервер та підключає
	 * його до наявного HTTP-сервера.
	 *
	 * @param server - HTTP-сервер застосунку Express.
	 */
	init(server: Server): void;
	/**
	 * Коректно завершує роботу WebSocket-сервера.
	 *
	 * Реалізація повинна зупинити heartbeat,
	 * закрити активні з'єднання та звільнити ресурси.
	 */
	close(): Promise<void>;
}
