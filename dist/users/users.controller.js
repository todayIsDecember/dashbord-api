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
import { User } from './user.entity.js';
import { ValidateMiddleware } from '../common/validate.middleware.js';
import { AuthGuardMiddleware } from '../auth/authGuard.middleware.js';
let UsersController = class UsersController extends BaseController {
    loggerService;
    userService;
    jwtService;
    configService;
    constructor(loggerService, userService, jwtService, configService) {
        super(loggerService);
        this.loggerService = loggerService;
        this.userService = userService;
        this.jwtService = jwtService;
        this.configService = configService;
        this.bindRouters([
            { path: '/login', method: 'post', func: this.login },
            {
                path: '/register',
                method: 'post',
                func: this.register,
                middlewares: [new ValidateMiddleware(UserRegisterDto)],
            },
            { path: '/info', method: 'get', func: this.info, middlewares: [new AuthGuardMiddleware()] },
        ]);
    }
    async login(req, res, next) {
        const user = await this.userService.validateUser(req.body);
        const secret = this.configService.get('JWT_TOKEN');
        if (!user) {
            next(new HTTPError(401, 'користувач не зареєстрований', 'login'));
            return;
        }
        const token = await this.jwtService.sign({
            sub: String(user.id),
            role: user.role,
            type: 'ACCESS',
        }, secret);
        this.send(res, 200, token);
        return this.loggerService.log('[login] Ви успішно зайшли');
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
};
UsersController = __decorate([
    injectable(),
    __param(0, inject(TYPES.ILogger)),
    __param(1, inject(TYPES.IUserService)),
    __param(2, inject(TYPES.IJWTSerive)),
    __param(3, inject(TYPES.IConfigService)),
    __metadata("design:paramtypes", [Object, Object, Object, Object])
], UsersController);
export { UsersController };
//# sourceMappingURL=users.controller.js.map