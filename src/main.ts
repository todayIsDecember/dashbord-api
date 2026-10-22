import { Container, ContainerModule } from 'inversify';
import { App } from './app.js';
import { ExeptionFilters } from './errors/exeption.filters.js';
import { LoggerService } from './logger/logger.service.js';
import { UsersController } from './users/users.controller.js';
import type { ILogger } from './logger/logger.interface.js';
import { TYPES } from './types.js';
import type { IExeptionFilters } from './errors/exeption.filters.interface.js';
import type { IUserController } from './users/users.controller.interface.js';
import type { IUserService } from './users/users.service.interface.js';
import { UsersService } from './users/users.service.js';
import { db } from './prisma/db.js';
import type { IUsersRepository } from './users/users.repository.interface.js';
import { UsersRepository } from './users/users.repository.js';
import type { IJWTService } from './auth/jwt.service.interface.js';
import { JWTService } from './auth/jwt.service.js';
import type { IConfigService } from './config/config.service.interface.js';
import { ConfigService } from './config/config.service.js';
import type { IMiddleware } from './common/middleware.interface.js';
import { AuthMiddleWare } from './auth/auth.middleware.js';
import type { IAuthService } from './auth/auth.service.interface.js';
import { AuthService } from './auth/auth.service.js';
import type { IRefreshSessionRepository } from './auth/refreshSession/refreshSession.repository.interface.js';
import { RefreshSessionRepository } from './auth/refreshSession/refreshSession.repository.js';
import { CsrfMiddleware } from './common/csrf.middleware.js';

export const appBindings = new ContainerModule(({ bind }) => {
	bind<ILogger>(TYPES.ILogger).to(LoggerService).inSingletonScope();
	bind<IExeptionFilters>(TYPES.IExeptionFilters).to(ExeptionFilters);
	bind<IUserController>(TYPES.IUserController).to(UsersController);
	bind<IUserService>(TYPES.IUserService).to(UsersService);
	bind<App>(TYPES.Apllication).to(App);
	bind(TYPES.DataBase).toConstantValue(db);
	bind<IUsersRepository>(TYPES.IUserRepository).to(UsersRepository).inSingletonScope();
	bind<IJWTService>(TYPES.IJWTService).to(JWTService);
	bind<IConfigService>(TYPES.IConfigService).to(ConfigService).inSingletonScope();
	bind<IMiddleware>(TYPES.IMiddleware).to(AuthMiddleWare);
	bind<IAuthService>(TYPES.IAuthService).to(AuthService);
	bind<IRefreshSessionRepository>(TYPES.IRefreshSessionRepository).to(RefreshSessionRepository);
	bind<IMiddleware>(TYPES.CsrfMiddleware).to(CsrfMiddleware);
});

export interface IBootstrapReturn {
	app: App;
	appContainer: Container;
}

function bootstrap(): IBootstrapReturn {
	const appContainer = new Container();
	appContainer.load(appBindings);
	const app = appContainer.get<App>(TYPES.Apllication);
	app.initApp();
	return { app, appContainer };
}
export const { app, appContainer } = bootstrap();
