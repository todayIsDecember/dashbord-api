import { Router, type Response } from 'express';
import type { ExpressReturnType, IControllerRoute } from './route.interface.js';
import type { ILogger } from '../logger/logger.interface.js';
import 'reflect-metadata';
export declare abstract class BaseController {
    private logger;
    private readonly _router;
    constructor(logger: ILogger);
    get router(): Router;
    send<T>(res: Response, code: number, message: T): ExpressReturnType;
    ok<T>(res: Response, message: T): ExpressReturnType;
    created(res: Response): ExpressReturnType;
    protected bindRouters(routers: IControllerRoute[]): void;
}
//# sourceMappingURL=base.controller.d.ts.map