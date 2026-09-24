import express, { type Express } from 'express';
import { Server } from 'node:http';
import type { UsersController } from './users/users.controller.js';
import type { IExeptionFilters } from './errors/exeption.filters.interface.js';
import type { ILogger } from './logger/logger.interface.js';
import { inject, injectable } from 'inversify';
import 'reflect-metadata';
import { TYPES } from './types.js';
import { json } from 'body-parser';

@injectable()
class App {
	app: Express;
	port: string;
	server: Server;

	constructor(
		@inject(TYPES.ILogger) private logger: ILogger,
		@inject(TYPES.IUserController) private usersController: UsersController,
		@inject(TYPES.IExeptionFilters) private exeptionFilters: IExeptionFilters,
	) {
		this.app = express();
		this.port = process.env.PORT ?? '8000';
	}

	useRouter(): void {
		this.app.use('/users', this.usersController.router);
	}

	useMiddleware(): void {
		this.app.use(json());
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
