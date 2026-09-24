import type { NextFunction, Request, Response } from 'express';
import { HTTPError } from './http-error.class.js';
import type { IExeptionFilters } from './exeption.filters.interface.js';
import type { ILogger } from '../logger/logger.interface.js';
import { inject, injectable } from 'inversify';
import 'reflect-metadata';
import { TYPES } from '../types.js';

@injectable()
export class ExeptionFilters implements IExeptionFilters {
	constructor(@inject(TYPES.ILogger) private logger: ILogger) {}
	catch(error: Error | HTTPError, req: Request, res: Response, next: NextFunction): void {
		if (error instanceof HTTPError) {
			this.logger.error(`[${error.context}] Помилка ${error.statusCode}: ${error.message}`);
			res.status(error.statusCode).send(error.message);
		} else {
			this.logger.error(error.message);
			res.status(500).send(error.message);
		}
	}
}
