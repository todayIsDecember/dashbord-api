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
import express, {} from 'express';
import { Server } from 'node:http';
import { inject, injectable } from 'inversify';
import 'reflect-metadata';
import { TYPES } from './types.js';
import { json } from 'body-parser';
import cookieParser from 'cookie-parser';
let App = class App {
    logger;
    usersController;
    exeptionFilters;
    authMiddlewre;
    app;
    port;
    server;
    constructor(logger, usersController, exeptionFilters, authMiddlewre) {
        this.logger = logger;
        this.usersController = usersController;
        this.exeptionFilters = exeptionFilters;
        this.authMiddlewre = authMiddlewre;
        this.app = express();
        this.port = process.env.PORT ?? '8000';
    }
    useRouter() {
        this.app.use('/users', this.usersController.router);
    }
    useMiddleware() {
        this.app.use(json());
        this.app.use(cookieParser());
        this.app.use(this.authMiddlewre.execute.bind(this.authMiddlewre));
    }
    useExeptions() {
        this.app.use(this.exeptionFilters.catch.bind(this.exeptionFilters));
    }
    async initApp() {
        this.useMiddleware();
        this.useRouter();
        this.useExeptions();
        this.server = this.app.listen(this.port);
        this.logger.log(`Сервер запущений на сервері http://localhost:${this.port}`);
    }
};
App = __decorate([
    injectable(),
    __param(0, inject(TYPES.ILogger)),
    __param(1, inject(TYPES.IUserController)),
    __param(2, inject(TYPES.IExeptionFilters)),
    __param(3, inject(TYPES.IMiddleware)),
    __metadata("design:paramtypes", [Object, Function, Object, Object])
], App);
export { App };
//# sourceMappingURL=app.js.map