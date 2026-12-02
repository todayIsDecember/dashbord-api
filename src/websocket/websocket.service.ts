import { inject, injectable } from 'inversify';
import type { IWebSocketService } from './websocket.service.interface';
import { WebSocketServer } from 'ws';
import { TYPES } from '../types';
import type { ILogger } from '../logger/logger.interface';
import type { Server } from 'node:http';
import type { IConnectionService } from './connection/connection.service.interface';
import type { IncomingMessage } from 'node:http';
import type WebSocket from 'ws';
import type { IHeartbeatService } from './heartbeat/heartbeat.service.interface';

@injectable()
export class WebSocketService implements IWebSocketService {
	private wss: WebSocketServer | null = null;
	constructor(
		@inject(TYPES.ILogger) private readonly logger: ILogger,
		@inject(TYPES.IConnectionsService) private readonly connectionService: IConnectionService,
		@inject(TYPES.IHeartbeatService) private readonly heartbeatService: IHeartbeatService,
	) {}

	/**
	 * Ініціалізує WebSocket-сервер на базі
	 * наявного HTTP-сервера Express.
	 */
	public init(server: Server): void {
		// Захищаємося від повторної ініціалізації.
		if (this.wss) {
			return;
		}
		// Використовуємо наявний HTTP-сервер,
		// а не створюємо окремий сервер на іншому порту.
		this.wss = new WebSocketServer({ server, path: '/ws' });

		this.wss.on('connection', (socket, request) => {
			this.handleConnection(socket, request);
		});

		this.wss.on('error', (error) => {
			this.logger.error(`WebSocket server error: ${error.message}`);
		});

		this.heartbeatService.start();
		this.logger.log('WebSocket server initialized');
	}
	/**
	 * Завершує роботу WebSocket-сервера.
	 *
	 * Закриває активні з'єднання та очікує
	 * завершення роботи WebSocketServer.
	 */
	public async close(): Promise<void> {
		const wss = this.wss;

		if (!wss) {
			return;
		}

		this.heartbeatService.stop();

		this.logger.log(`Active clients: ${wss.clients.size}`);

		const shutdownTimeoutMs = 5_000;

		const timeout = setTimeout(() => {
			this.logger.log('WebSocket fallback timeout reached');

			this.logger.log(`Remaining clients: ${wss.clients.size}`);

			for (const client of wss.clients) {
				this.logger.log(`Terminating client: ${client.readyState}`);

				client.terminate();
			}
		}, shutdownTimeoutMs);

		try {
			for (const client of wss.clients) {
				this.logger.log(`Closing client: ${client.readyState}`);

				client.once('close', (code) => {
					this.logger.log(`Client closed with code: ${code}`);
				});

				client.close(1001, 'Server shutting down');
			}

			this.logger.log('Calling wss.close()');

			await new Promise<void>((resolve, reject) => {
				wss.close((error) => {
					this.logger.log('wss.close callback executed');

					if (error) {
						reject(error);
						return;
					}

					resolve();
				});
			});

			this.wss = null;

			this.logger.log('WebSocket server closed');
		} finally {
			clearTimeout(timeout);

			this.logger.log('WebSocket shutdown timer cleared');
		}
	}
	/**
	 * Обробляє нове WebSocket-з'єднання.
	 *
	 * Отримує дані користувача, реєструє з'єднання
	 * та встановлює слухачів подій сокета.
	 */
	private handleConnection(socket: WebSocket, request: IncomingMessage): void {
		const url = new URL(request.url ?? '/', 'http://localhost');
		const userId = Number(url.searchParams.get('userId'));
		const userName = url.searchParams.get('userName')?.trim() || `Користувач ${userId}`;

		if (typeof userId !== 'number' || !Number.isSafeInteger(userId) || userId <= 0) {
			socket.close(1008, 'Не коректний ідентифікатор користувача');
			return;
		}
		const client = this.connectionService.registerConnection(socket, userId, userName);

		client.on('pong', () => {
			this.heartbeatService.handlePong(client);
		});
		// Обробляємо вхідні повідомлення.
		client.on('message', (data) => {
			this.logger.log(`Повідомлення від користувача ${client.userId}: ${data.toString()}`);
		});

		// Видаляємо з'єднання після відключення клієнта.
		client.on('close', () => {
			this.connectionService.unregisterConnection(client);
		});

		// Обробляємо помилки конкретного сокета.
		client.on('error', (error) => {
			this.logger.log(`Помилка сокета: ${error.message}`);
		});

		// Повідомляємо клієнта про успішну реєстрацію.
		client.send(
			JSON.stringify({
				type: 'SUCCESS',
				message: `Привіт, ${client.userName}!`,
			}),
		);
	}
}
