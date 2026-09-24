import type { NextFunction, Request, Response } from 'express';
import { HTTPError } from './http-error.class.js';
import type { IExeptionFilters } from './exeption.filters.interface.js';
import type { ILogger } from '../logger/logger.interface.js';
import 'reflect-metadata';
export declare class ExeptionFilters implements IExeptionFilters {
    private logger;
    constructor(logger: ILogger);
    catch(error: Error | HTTPError, req: Request, res: Response, next: NextFunction): void;
}
//# sourceMappingURL=exeption.filters.d.ts.map