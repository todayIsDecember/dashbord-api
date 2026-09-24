import type { NextFunction, Request, Response } from 'express';
import { BaseController } from '../common/base.controller.js';
import type { ILogger } from '../logger/logger.interface.js';
import 'reflect-metadata';
import type { IUserController } from './users.controller.interface.js';
export declare class UsersController extends BaseController implements IUserController {
    private loggerService;
    constructor(loggerService: ILogger);
    login(req: Request, res: Response, next: NextFunction): void;
    register(req: Request, res: Response, next: NextFunction): void;
}
//# sourceMappingURL=users.controller.d.ts.map