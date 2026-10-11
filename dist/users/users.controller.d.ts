import type { NextFunction, Request, Response } from 'express';
import { BaseController } from '../common/base.controller.js';
import type { ILogger } from '../logger/logger.interface.js';
import 'reflect-metadata';
import type { IUserController } from './users.controller.interface.js';
import type { USerLoginDto } from './dto/user-login.dto.js';
import { UserRegisterDto } from './dto/user-register.dto.js';
import type { IUserService } from './users.service.interface.js';
import type { IJWTSerive } from '../auth/jwt.service.interface.js';
import type { IConfigService } from '../config/config.service.interface.js';
export declare class UsersController extends BaseController implements IUserController {
    private loggerService;
    private userService;
    private jwtService;
    private readonly configService;
    constructor(loggerService: ILogger, userService: IUserService, jwtService: IJWTSerive, configService: IConfigService);
    login(req: Request<{}, {}, USerLoginDto>, res: Response, next: NextFunction): Promise<void>;
    register({ body }: Request<{}, {}, UserRegisterDto>, res: Response, next: NextFunction): Promise<void>;
    info(req: Request, res: Response, next: NextFunction): Promise<void>;
}
//# sourceMappingURL=users.controller.d.ts.map