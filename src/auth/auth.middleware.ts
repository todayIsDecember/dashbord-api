import { injectable, inject } from 'inversify';
import type { IMiddleware } from '../common/middleware.interface';
import type { Request, Response, NextFunction } from 'express';
import { TYPES } from '../types';
import { HTTPError } from '../errors/http-error.class';
import type { IAuthService } from './auth.service.interface';

@injectable()
export class AuthMiddleWare implements IMiddleware {
	constructor(@inject(TYPES.IAuthService) private authService: IAuthService) {}
	async execute(req: Request, res: Response, next: NextFunction): Promise<void> {
		try {
			if (!req.headers.authorization) {
				return next();
			}
			const [scheme, token] = req.headers.authorization.split(' ');
			if (scheme !== 'Bearer' || !token) {
				return next(new HTTPError(401, 'не правильний формат авторизації', '[Auth]'));
			}
			const payload = await this.authService.verifyAccessToken(token);
			req.userId = payload.sub;
			req.role = payload.role;
			next();
		} catch (error: unknown) {
			next(new HTTPError(401, 'не авторизований', '[Auth]'));
		}
	}
}
