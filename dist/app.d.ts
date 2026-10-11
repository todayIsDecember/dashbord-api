import { type Express } from 'express';
import { Server } from 'node:http';
import type { UsersController } from './users/users.controller.js';
import type { IExeptionFilters } from './errors/exeption.filters.interface.js';
import type { ILogger } from './logger/logger.interface.js';
import 'reflect-metadata';
import type { IMiddleware } from './common/middleware.interface.js';
declare class App {
    private logger;
    private usersController;
    private exeptionFilters;
    private authMiddlewre;
    app: Express;
    port: string;
    server: Server;
    constructor(logger: ILogger, usersController: UsersController, exeptionFilters: IExeptionFilters, authMiddlewre: IMiddleware);
    useRouter(): void;
    useMiddleware(): void;
    useExeptions(): void;
    initApp(): Promise<void>;
}
export { App };
//# sourceMappingURL=app.d.ts.map