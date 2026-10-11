import type { IMiddleware } from '../common/middleware.interface';
import type { Request, Response, NextFunction } from 'express';
import { HTTPError } from '../errors/http-error.class';

export class AuthGuardMiddleware implements IMiddleware {
	async execute(req: Request, res: Response, next: NextFunction): Promise<void> {
		if (req.userId) {
			next();
			return;
		}
		next(new HTTPError(401, 'Ви не авторизовані', 'Auth'));
	}
}
