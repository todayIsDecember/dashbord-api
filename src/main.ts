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
import { UserService } from './users/users.service.js';

export const appBindings = new ContainerModule(({ bind }) => {
	bind<ILogger>(TYPES.ILogger).to(LoggerService);
	bind<IExeptionFilters>(TYPES.IExeptionFilters).to(ExeptionFilters);
	bind<IUserController>(TYPES.IUserController).to(UsersController);
	bind<IUserService>(TYPES.IUserService).to(UserService);
	bind<App>(TYPES.Apllication).to(App);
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
