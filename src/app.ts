import express, { type Express } from 'express';
import { Server } from 'node:http';
import type { UsersController } from './users/users.controller.js';
import type { IExeptionFilters } from './errors/exeption.filters.interface.js';
import type { ILogger } from './logger/logger.interface.js';
import { inject, injectable } from 'inversify';
import 'reflect-metadata';
import { TYPES } from './types.js';
import { json } from 'body-parser';
import type { IMiddleware } from './common/middleware.interface.js';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import type { IConfigService } from './config/config.service.interface.js';
import type { IWebSocketService } from './websocket/websocket.service.interface.js';
import { db } from './prisma/db.js';

@injectable()
class App {
	app: Express;
	port: string;
	server: Server;
	allowedOrigins: string[];
	private shutdownPromise: Promise<void> | null = null;

	constructor(
		@inject(TYPES.ILogger) private logger: ILogger,
		@inject(TYPES.IUserController) private usersController: UsersController,
		@inject(TYPES.IExeptionFilters) private exeptionFilters: IExeptionFilters,
		@inject(TYPES.IMiddleware) private authMiddleware: IMiddleware,
		@inject(TYPES.CsrfMiddleware) private csrfMiddleware: IMiddleware,
		@inject(TYPES.IConfigService) private configService: IConfigService,
		@inject(TYPES.IWebSocketService) private readonly websocketService: IWebSocketService,
	) {
		this.app = express();
		this.port = process.env.PORT ?? '8000';
		this.allowedOrigins =
			this.configService.get('ENVIRONMENT') === 'development'
				? ['http://127.0.0.1:5500', 'http://localhost:5500']
				: this.configService
						.get('ORIGINS')
						.split(',')
						.map((origin: string) => origin.trim());
	}

	useRouter(): void {
		this.app.use('/users', this.usersController.router);
	}

	useMiddleware(): void {
		this.app.use(json());
		this.app.use(
			cors({
				origin: this.allowedOrigins,
				credentials: true,
				methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
				allowedHeaders: ['Content-Type', 'authorization'],
			}),
		);
		this.app.use(cookieParser());
		this.app.use(this.csrfMiddleware.execute.bind(this.csrfMiddleware));
		this.app.use(this.authMiddleware.execute.bind(this.authMiddleware));
	}
	useExeptions(): void {
		this.app.use(this.exeptionFilters.catch.bind(this.exeptionFilters));
	}
	public shutdown(): Promise<void> {
		if (this.shutdownPromise === null) {
			this.shutdownPromise = this.performShutdown();
		}
		return this.shutdownPromise;
	}

	public async initApp(): Promise<void> {
		this.useMiddleware();
		this.useRouter();
		this.useExeptions();
		this.server = this.app.listen(this.port);
		this.websocketService.init(this.server);
		this.logger.log(`Сервер запущений на сервері http://localhost:${this.port}`);
		this.logger.log(`Веб-сокет запущений на сервері ws://localhost:${this.port}/ws`);
	}

	private async performShutdown(): Promise<void> {
		this.logger.log('Application shutting down...');

		// Ініціюємо закриття HTTP-сервера та WebSocket-сервера.
		// Обидва процеси повинні виконуватися паралельно.
		const results = await Promise.allSettled([
			this.closeHttpServer(),
			this.websocketService.close(),
		]);

		// Перевіряємо результати завершення роботи серверів.
		for (const result of results) {
			if (result.status === 'rejected') {
				this.logger.log(`Server shutdown error: ${String(result.reason)}`);
			}
		}

		// Не відключаємо БД, якщо завершення серверів
		// не вдалося підтвердити.
		if (results.some((result) => result.status === 'rejected')) {
			throw new Error('Failed to shut down servers');
		}

		// Закриваємо підключення до бази даних
		// після завершення роботи серверів.
		await db.close();

		this.logger.log('Database disconnected');
		this.logger.log('Application shutdown completed');
	}
	private closeHttpServer(): Promise<void> {
		return new Promise<void>((resolve, reject) => {
			this.server.close((error) => {
				if (error) {
					reject(error);
					return;
				}

				this.logger.log('HTTP server closed');

				resolve();
			});
		});
	}
}

export { App };
