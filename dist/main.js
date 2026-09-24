import { Container, ContainerModule } from 'inversify';
import { App } from './app.js';
import { ExeptionFilters } from './errors/exeption.filters.js';
import { LoggerService } from './logger/logger.service.js';
import { UsersController } from './users/users.controller.js';
import { TYPES } from './types.js';
export const appBindings = new ContainerModule(({ bind }) => {
    bind(TYPES.ILogger).to(LoggerService);
    bind(TYPES.IExeptionFilters).to(ExeptionFilters);
    bind(TYPES.IUserController).to(UsersController);
    bind(TYPES.Apllication).to(App);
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