var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { BaseController } from '../common/base.controller.js';
import { HTTPError } from '../errors/http-error.class.js';
import { inject, injectable } from 'inversify';
import 'reflect-metadata';
import { TYPES } from '../types.js';
import { UserRegisterDto } from './dto/user-register.dto.js';
import { ValidateMiddleware } from '../common/validate.middleware.js';
import { AuthGuardMiddleware } from '../auth/authGuard.middleware.js';
let UsersController = class UsersController extends BaseController {
    loggerService;
    userService;
    authService;
    constructor(loggerService, userService, authService) {
        super(loggerService);
        this.loggerService = loggerService;
        this.userService = userService;
        this.authService = authService;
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
    async login(req, res, next) {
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
        }
        catch (error) {
            next(new HTTPError(401, 'проблема з записом токена', 'auth'));
        }
    }
    async register({ body }, res, next) {
        const result = await this.userService.createUser(body);
        if (!result) {
            return next(new HTTPError(422, 'Такий користувач уже існує', 'register'));
        }
        this.send(res, 201, result);
    }
    async info(req, res, next) {
        this.send(res, 200, { id: req.userId, role: req.role });
    }
    async refresh(req, res, next) {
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
    async logout(req, res, next) {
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
    async logoutAll(req, res, next) {
        await this.authService.logoutAll(req.userId);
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
};
UsersController = __decorate([
    injectable(),
    __param(0, inject(TYPES.ILogger)),
    __param(1, inject(TYPES.IUserService)),
    __param(2, inject(TYPES.IAuthService)),
    __metadata("design:paramtypes", [Object, Object, Object])
], UsersController);
export { UsersController };
//# sourceMappingURL=users.controller.js.map