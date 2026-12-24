import { inject, injectable } from 'inversify';
import type { IWebSocketService } from './websocket.service.interface';
import { WebSocketServer } from 'ws';
import { TYPES } from '../types';
import type { ILogger } from '../logger/logger.interface';
import type { Server } from 'node:http';
import type { IConnectionService } from './connection/connection.service.interface';
import type { IncomingMessage } from 'node:http';
import WebSocket from 'ws';
import type { IHeartbeatService } from './heartbeat/heartbeat.service.interface';
import type { Duplex } from 'node:stream';
import type { IWsAuthService, WsAuthenticatedUser } from './auth/ws-auth.service.interface';
import { HTTPError } from '../errors/http-error.class';
import { STATUS_CODES } from 'node:http';
import type { IConfigService } from '../config/config.service.interface';
import type { IAuthExpirationService } from './auth/auth-expiration.service.interface';
import type { UserWebSocket } from './websocket.types';
import { isIPv4 } from 'node:net';
import type { IRateLimiterService } from './rate-limiter/rate-limiter.service.interface';
import type { IConnectionLimiterService } from './connection/connection-limiter/connection-limiter.service.interface';

@injectable()
export class WebSocketService implements IWebSocketService {
	private wss: WebSocketServer | null = null;
	private httpServer: Server | null = null;
	/**
	 * Сокети, які ще проходять автентифікацію
	 * та не стали WebSocket-з'єднаннями.
	 */
	private pendingUpgrades = new Set<Duplex>();
	/**
	 * Асинхронні операції обробки HTTP Upgrade,
	 * які ще не завершилися.
	 */
	private pendingUpgradeTasks = new Set<Promise<void>>();
	private isShuttingdown: boolean = false;
	private readonly authenticationTimeoutMs = 5_000;
	private readonly allowedOrigin: ReadonlySet<string>;
	private readonly maxPayloadSize = 2 * 1024 * 1024;
	private readonly maxConcurencyAuthentications = 100;
	private activeAuthentications = 0;

	private readonly rejectUpgradeTimeoutMs = 1_000;

	constructor(
		@inject(TYPES.ILogger) private readonly logger: ILogger,
		@inject(TYPES.IConnectionsService) private readonly connectionService: IConnectionService,
		@inject(TYPES.IHeartbeatService) private readonly heartbeatService: IHeartbeatService,
		@inject(TYPES.IWsAuthService) private readonly wsAuthService: IWsAuthService,
		@inject(TYPES.IConfigService) private readonly configService: IConfigService,
		@inject(TYPES.IAuthExpirationService)
		private readonly authExpirationService: IAuthExpirationService,
		@inject(TYPES.IRateLimiterService) private readonly rateLimiterService: IRateLimiterService,
		@inject(TYPES.IConnectionLimiterService)
		private readonly connectionLimiterService: IConnectionLimiterService,
	) {
		const isDeveloper = this.configService.get('NODE_ENV') === 'development';
		this.allowedOrigin = new Set(
			isDeveloper
				? ['http://localhost:5500', 'http://127.0.0.1:5500']
				: this.configService
						.get('ORIGINS')
						.split(',')
						.map((origin) => origin.trim())
						.filter(Boolean),
		);
	}

	/**
	 * Ініціалізує WebSocket-сервер на базі
	 * наявного HTTP-сервера Express.
	 */
	public init(server: Server): void {
		// Захищаємося від повторної ініціалізації.
		if (this.wss) {
			return;
		}

		this.httpServer = server;
		this.isShuttingdown = false;
		// Використовуємо наявний HTTP-сервер,
		// а не створюємо окремий сервер на іншому порту.
		this.wss = new WebSocketServer({ noServer: true, maxPayload: this.maxPayloadSize });

		server.on('upgrade', this.upgradeListener);

		this.wss.on('error', (error) => {
			this.logger.error(`WebSocket server error: ${error.message}`);
		});

		this.heartbeatService.start();
		this.rateLimiterService.start();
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

		this.isShuttingdown = true;

		this.httpServer?.off('upgrade', this.upgradeListener);

		this.heartbeatService.stop();

		this.rateLimiterService.stop();

		this.authExpirationService.clearAllTimers();

		this.logger.log(`Active clients: ${wss.clients.size}`);

		this.logger.log(`Pending upgrades: ${this.pendingUpgrades.size}`);

		// Примусово закриваємо транспортні сокети,
		// які ще не завершили процедуру WebSocket Upgrade.
		for (const socket of this.pendingUpgrades) {
			socket.destroy();
		}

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

			await Promise.allSettled(this.pendingUpgradeTasks);
			this.pendingUpgradeTasks.clear();
			this.pendingUpgrades.clear();
			this.connectionLimiterService.clear();

			this.wss = null;
			this.httpServer = null;

			this.logger.log('WebSocket server closed');
		} finally {
			clearTimeout(timeout);
			this.logger.log('WebSocket shutdown timer cleared');
		}
	}
	/**
	 * Реєструє WebSocket-з'єднання користувача,
	 * який уже успішно пройшов автентифікацію.
	 *
	 * @param socket - Встановлене WebSocket-з'єднання.
	 * @param user - Перевірені дані користувача.
	 */
	private handleAuthenticatedConnection(socket: WebSocket, user: WsAuthenticatedUser): void {
		socket.on('error', (err) => {
			this.logger.error(`Socket error: ${err.message}`);
		});

		const client = this.connectionService.registerConnection(socket, user);
		client.on('close', () => {
			this.connectionService.unregisterConnection(client);
			this.authExpirationService.clearTimer(client);
		});
		client.on('pong', () => {
			this.heartbeatService.handlePong(client);
		});
		client.on('message', (data) => {
			if (!this.canExchangeMessages(client)) return;
			this.logger.log(`Message from client: ${client.userId}`);
		});

		this.authExpirationService.scheduleExpiration(client);
		if (!this.canExchangeMessages(client)) return;
		client.send(
			JSON.stringify({
				type: 'SUCCESS',
				message: `Welcome ${client.userName}`,
			}),
		);
	}

	/**
	 * Відхиляє HTTP Upgrade Request та закриває
	 * мережеве з'єднання.
	 */
	private rejectUpgrade(socket: Duplex, statusCode: number): void {
		if (socket.destroyed || !socket.writable) {
			socket.destroy();
			return;
		}
		const statusMessage = STATUS_CODES[statusCode] ?? 'unknown';
		const authHeader = statusCode === 401 ? 'WWW-Authenticate: Bearer\r\n' : '';

		const fallbackTimer = setTimeout(() => {
			socket.destroy();
		}, this.rejectUpgradeTimeoutMs);
		socket.once('close', () => {
			clearTimeout(fallbackTimer);
		});
		socket.end(
			`HTTP/1.1 ${statusCode} ${statusMessage}\r\n` +
				authHeader +
				'Connection: close\r\n' +
				'Content-Length: 0\r\n' +
				'\r\n',
			() => {
				socket.destroy();
			},
		);
	}
	/**
	 * Обробник події HTTP Upgrade.
	 *
	 * Зберігаємо посилання на функцію, щоб мати
	 * можливість видалити її під час Graceful Shutdown.
	 */

	private readonly upgradeListener = (
		request: IncomingMessage,
		socket: Duplex,
		head: Buffer,
	): void => {
		const task = this.handleUpgrade(request, socket, head).catch((error: unknown) => {
			this.logger.error(`Unhandled upgrade error: ${String(error)}`);
			socket.destroy();
		});
		this.pendingUpgradeTasks.add(task);

		void task.then(() => this.pendingUpgradeTasks.delete(task));
	};
	/**
	 * Обробляє запит на перехід з HTTP
	 * на протокол WebSocket.
	 *
	 * Автентифікація виконується до встановлення
	 * WebSocket-з'єднання.
	 */
	private async handleUpgrade(
		request: IncomingMessage,
		socket: Duplex,
		head: Buffer,
	): Promise<void> {
		const handleSocketError = (error: Error) => {
			this.logger.error(`Upgrade socket error: ${error.message}`);
			socket.destroy();
		};
		socket.on('error', handleSocketError);
		const wss = this.wss;
		if (!wss || this.isShuttingdown) {
			this.rejectUpgrade(socket, 503);
			return;
		}
		this.pendingUpgrades.add(socket);
		try {
			const url = new URL(request.url ?? '/', 'ws://localhost');
			if (url.pathname !== '/ws') {
				this.rejectUpgrade(socket, 404);
				return;
			}

			this.validateOrigin(request);

			const clientIp = this.resolveClientIp(request);

			if (!this.rateLimiterService.consume(clientIp)) {
				throw new HTTPError(429, 'Handshake rate limit exceeded', '[WebSocketService]');
			}

			if (socket.destroyed || !socket.writable) {
				socket.destroy();
				return;
			}
			const isIpReserved = this.connectionLimiterService.acquireByIp(clientIp, socket);
			if (!isIpReserved) {
				throw new HTTPError(429, 'IP connection limit exceeded', '[WebSocketService]');
			}
			socket.once('close', () => this.connectionLimiterService.releaseByIp(clientIp, socket));

			const user = await this.authenticationWithTimeout(request);
			// Поки ми очікували відповіді від БД,
			// сервер міг почати завершення роботи.
			if (this.wss !== wss || this.isShuttingdown) {
				this.rejectUpgrade(socket, 503);
				return;
			}
			// Клієнт міг від'єднатися під час автентифікації.
			if (socket.destroyed || !socket.writable) {
				socket.destroy();
				return;
			}
			// Передаємо сокет бібліотеці ws для завершення Upgrade.
			if (Date.now() >= user.authExpiresAt) {
				this.rejectUpgrade(socket, 401);
				return;
			}

			const isUserReserved = this.connectionLimiterService.acquireByUser(user.userId, socket);
			if (!isUserReserved) {
				throw new HTTPError(429, 'User connection limit exceeded', '[WebSocketService]');
			}
			socket.once('close', () => this.connectionLimiterService.releaseByUser(user.userId, socket));

			wss.handleUpgrade(request, socket, head, (client) => {
				// Передаємо управління помилками WebSocket-сервісу.
				socket.off('error', handleSocketError);
				try {
					this.handleAuthenticatedConnection(client, user);
				} catch (error: unknown) {
					this.logger.error(`Connection initialization failed: ${String(error)}`);
					client.terminate();
				}
			});
		} catch (error) {
			this.handleUpgradeError(socket, error);
		} finally {
			this.pendingUpgrades.delete(socket);
		}
	}

	private handleUpgradeError(socket: Duplex, error: unknown): void {
		if (
			error instanceof HTTPError &&
			Number.isInteger(error.statusCode) &&
			((error.statusCode >= 400 && error.statusCode <= 499) || error.statusCode === 503)
		) {
			this.logger.error(`Web Socket upgrade reject ${error.statusCode} ${error.message}`);
			this.rejectUpgrade(socket, error.statusCode);
			return;
		}
		this.logger.error(`Web Socket upgrade failed ${String(error)}`);
		this.rejectUpgrade(socket, 500);
	}

	private async authenticationWithTimeout(request: IncomingMessage): Promise<WsAuthenticatedUser> {
		if (this.activeAuthentications >= this.maxConcurencyAuthentications) {
			throw new HTTPError(503, 'Authentication capacity exceeded', '[WebSocket Service]');
		}
		this.activeAuthentications++;
		let timeout: NodeJS.Timeout | undefined;
		const authenticationTask = this.wsAuthService.authenticate(request);
		const trackedTask = authenticationTask
			.then(
				() => undefined,
				() => undefined,
			)
			.finally(() => this.activeAuthentications--);
		this.pendingUpgradeTasks.add(trackedTask);
		void trackedTask.then(() => this.pendingUpgradeTasks.delete(trackedTask));
		const timeoutPromise = new Promise<never>((_, reject) => {
			timeout = setTimeout(() => {
				reject(new HTTPError(503, 'Authentication timeout', '[WebSocket Service]'));
			}, this.authenticationTimeoutMs);
		});
		try {
			return await Promise.race([authenticationTask, timeoutPromise]);
		} finally {
			clearTimeout(timeout);
		}
	}
	private validateOrigin(request: IncomingMessage): void {
		const origin = request.headers.origin;
		if (origin === undefined) return;
		if (!this.allowedOrigin.has(origin)) {
			throw new HTTPError(403, 'Origin is not allowed', '[WebSocketService]');
		}
	}
	private canExchangeMessages(client: UserWebSocket): boolean {
		if (this.isShuttingdown || client.readyState !== WebSocket.OPEN) {
			return false;
		}

		if (Date.now() >= client.authExpiresAt) {
			this.authExpirationService.clearTimer(client);
			client.close(401, 'Authentication expired');
			return false;
		}
		return true;
	}
	private resolveClientIp(request: IncomingMessage): string {
		const clientIp = request.socket.remoteAddress;
		if (!clientIp) {
			throw new HTTPError(400, "Ip doesn't exist", '[WebSocket Service]');
		}
		if (clientIp.startsWith('::ffff:') && isIPv4(clientIp.slice(7))) {
			return clientIp.slice(7);
		}
		return clientIp;
	}
}
