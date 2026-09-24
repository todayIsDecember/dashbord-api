var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Logger } from 'tslog';
import { injectable } from 'inversify';
import 'reflect-metadata';
let LoggerService = class LoggerService {
    logger;
    constructor() {
        this.logger = new Logger({
            type: 'pretty',
            pretty: {
                timeZone: 'local',
                style: true,
                template: '{{dateIsoStr}} {{logLevelName}} {{name}}',
            },
        });
    }
    log(...args) {
        this.logger.info(...args);
    }
    error(...args) {
        this.logger.error(...args);
    }
    warn(...args) {
        this.logger.warn(...args);
    }
};
LoggerService = __decorate([
    injectable(),
    __metadata("design:paramtypes", [])
], LoggerService);
export { LoggerService };
//# sourceMappingURL=logger.service.js.map