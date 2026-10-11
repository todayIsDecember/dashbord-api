import { Container, ContainerModule } from 'inversify';
import { App } from './app.js';
import { ExeptionFilters } from './errors/exeption.filters.js';
import { LoggerService } from './logger/logger.service.js';
import { UsersController } from './users/users.controller.js';
import { TYPES } from './types.js';
import { UsersService } from './users/users.service.js';
import { db } from './prisma/db.js';
import { UsersRepository } from './users/users.repository.js';
import { JWTSerive } from './auth/jwt.service.js';
import { ConfigService } from './config/config.service.js';
import { AuthMiddleWare } from './auth/auth.middleware.js';
export const appBindings = new ContainerModule(({ bind }) => {
    bind(TYPES.ILogger).to(LoggerService).inSingletonScope();
    bind(TYPES.IExeptionFilters).to(ExeptionFilters);
    bind(TYPES.IUserController).to(UsersController);
    bind(TYPES.IUserService).to(UsersService);
    bind(TYPES.Apllication).to(App);
    bind(TYPES.DataBase).toConstantValue(db);
    bind(TYPES.IUserRepository).to(UsersRepository).inSingletonScope();
    bind(TYPES.IJWTSerive).to(JWTSerive);
    bind(TYPES.IConfigService).to(ConfigService).inSingletonScope();
    bind(TYPES.IMiddleware).to(AuthMiddleWare);
});
function bootstrap() {
    const appContainer = new Container();
    appContainer.load(appBindings);
    const app = appContainer.get(TYPES.Apllication);
    app.initApp();
    return { app, appContainer };
}
export const { app, appContainer } = bootstrap();
//# sourceMappingURL=main.js.map