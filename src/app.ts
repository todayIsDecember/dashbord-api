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

@injectable()
class App {
	app: Express;
	port: string;
	server: Server;
	allowedOrigins: string[];

	constructor(
		@inject(TYPES.ILogger) private logger: ILogger,
		@inject(TYPES.IUserController) private usersController: UsersController,
		@inject(TYPES.IExeptionFilters) private exeptionFilters: IExeptionFilters,
		@inject(TYPES.IMiddleware) private authMiddleware: IMiddleware,
		@inject(TYPES.CsrfMiddleware) private csrfMiddleware: IMiddleware,
		@inject(TYPES.IConfigService) private configService: IConfigService,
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

	public async initApp(): Promise<void> {
		this.useMiddleware();
		this.useRouter();
		this.useExeptions();
		this.server = this.app.listen(this.port);
		this.logger.log(`Сервер запущений на сервері http://localhost:${this.port}`);
	}
}

export { App };
