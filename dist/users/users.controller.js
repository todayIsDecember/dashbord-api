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
let UsersController = class UsersController extends BaseController {
    loggerService;
    constructor(loggerService) {
        super(loggerService);
        this.loggerService = loggerService;
        this.bindRouters([
            { path: '/login', method: 'post', func: this.login },
            { path: '/register', method: 'post', func: this.register },
        ]);
    }
    login(req, res, next) {
        next(new HTTPError(401, 'користувач не зареєстрований', 'login'));
    }
    register(req, res, next) {
        this.ok(res, 'register');
    }
};
UsersController = __decorate([
    injectable(),
    __param(0, inject(TYPES.ILogger)),
    __metadata("design:paramtypes", [Object])
], UsersController);
export { UsersController };
//# sourceMappingURL=users.controller.js.map