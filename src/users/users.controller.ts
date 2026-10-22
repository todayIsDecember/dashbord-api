import type { NextFunction, Request, Response } from 'express';
import { BaseController } from '../common/base.controller.js';
import { HTTPError } from '../errors/http-error.class.js';
import type { ILogger } from '../logger/logger.interface.js';
import { inject, injectable } from 'inversify';
import 'reflect-metadata';
import { TYPES } from '../types.js';
import type { IUserController } from './users.controller.interface.js';
import type { USerLoginDto } from './dto/user-login.dto.js';
import { UserRegisterDto } from './dto/user-register.dto.js';
import type { IUserService } from './users.service.interface.js';
import { ValidateMiddleware } from '../common/validate.middleware.js';
import { AuthGuardMiddleware } from '../auth/authGuard.middleware.js';
import type { IConfigService } from '../config/config.service.interface.js';
import type { IAuthService } from '../auth/auth.service.interface.js';

@injectable()
export class UsersController extends BaseController implements IUserController {
	constructor(
		@inject(TYPES.ILogger) private loggerService: ILogger,
		@inject(TYPES.IUserService) private userService: IUserService,
		@inject(TYPES.IAuthService) private authService: IAuthService,
	) {
		super(loggerService);
		this.bindRouters([
			{ path: '/login', method: 'post', func: this.login },
			{
				path: '/register',
				method: 'post',
				func: this.register,
				middlewares: [new ValidateMiddleware(UserRegisterDto)],
			},
			{ path: '/info', method: 'get', func: this.info, middlewares: [new AuthGuardMiddleware()] },
			{
				path: '/refresh',
				method: 'post',
				func: this.refresh,
			},
			{
				path: '/logout',
				method: 'delete',
				func: this.logout,
			},
			{
				path: '/logout-all',
				method: 'delete',
				func: this.logoutAll,
				middlewares: [new AuthGuardMiddleware()],
			},
		]);
	}

	async login(
		req: Request<{}, {}, USerLoginDto>,
		res: Response,
		next: NextFunction,
	): Promise<void> {
		try {
			const user = await this.userService.validateUser(req.body);
			if (!user) {
				next(new HTTPError(401, 'користувач не зареєстрований', 'login'));
				return;
			}
			const accessToken = await this.authService.createAccessToken({
				sub: String(user.id),
				role: user.role,
			});
			const refreshToken = await this.authService.createRefreshToken({
				sub: String(user.id),
			});

			res.cookie('refreshToken', refreshToken, {
				httpOnly: true,
				secure: false,
				sameSite: 'strict',
				maxAge: 30 * 24 * 60 * 60 * 1000,
				path: '/',
			});

			this.send(res, 200, { accessToken });
			this.loggerService.log('[login] Ви успішно зайшли');
			return;
		} catch (error) {
			next(new HTTPError(401, 'проблема з записом токена', 'auth'));
		}
	}

	async register(
		{ body }: Request<{}, {}, UserRegisterDto>,
		res: Response,
		next: NextFunction,
	): Promise<void> {
		const result = await this.userService.createUser(body);
		if (!result) {
			return next(new HTTPError(422, 'Такий користувач уже існує', 'register'));
		}
		this.send(res, 201, result);
	}

	async info(req: Request, res: Response, next: NextFunction): Promise<void> {
		this.send(res, 200, { id: req.userId, role: req.role });
	}

	async refresh(req: Request, res: Response, next: NextFunction): Promise<void> {
		const oldRefreshToken = req.cookies.refreshToken;
		if (!oldRefreshToken) {
			return next(new HTTPError(401, 'Refresh token не заданий', 'Auth'));
		}
		const payload = await this.authService.rotateRefreshToken(oldRefreshToken);
		const result = await this.userService.getUser(payload.sub);
		if (!result) {
			return next(new HTTPError(401, 'Такого користувача не існує', 'refresh'));
		}
		const accessToken = await this.authService.createAccessToken({
			sub: String(result.id),
			role: result.role,
		});
		const refreshToken = await this.authService.createRefreshToken({
			sub: String(result.id),
		});
		res.cookie('refreshToken', refreshToken, {
			httpOnly: true,
			secure: false,
			sameSite: 'strict',
			maxAge: 30 * 24 * 60 * 60 * 1000,
			path: '/',
		});
		this.send(res, 200, { accessToken });
	}
	async logout(req: Request, res: Response, next: NextFunction): Promise<void> {
		const refreshToken = req.cookies.refreshToken;
		if (!refreshToken) {
			return next(new HTTPError(401, 'Refresh token не заданий', 'Auth'));
		}
		await this.authService.logout(refreshToken);
		res.clearCookie('refreshToken', {
			httpOnly: true,
			secure: false,
			sameSite: 'strict',
			path: '/',
		});
		this.send(res, 200, {
			message: 'Вихід виконано успішно',
		});
	}

	async logoutAll(req: Request, res: Response, next: NextFunction): Promise<void> {
		await this.authService.logoutAll(req.userId!);
		res.clearCookie('refreshToken', {
			httpOnly: true,
			secure: false,
			sameSite: 'strict',
			path: '/',
		});
		this.send(res, 200, {
			message: 'Вихід виконано успішно',
		});
	}
}
