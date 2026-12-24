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
import type { IWebSocketService } from './websocket/websocket.service.interface.js';
import { WebSocketService } from './websocket/websocket.service.js';
import type { IConnectionService } from './websocket/connection/connection.service.interface.js';
import { ConnectionService } from './websocket/connection/connection.service.js';
import type { IHeartbeatService } from './websocket/heartbeat/heartbeat.service.interface.js';
import { HeartbeatService } from './websocket/heartbeat/heartbeat.service.js';
import type { IWsAuthService } from './websocket/auth/ws-auth.service.interface.js';
import { WsAuthService } from './websocket/auth/ws-auth.service.js';
import type { IAuthExpirationService } from './websocket/auth/auth-expiration.service.interface.js';
import { AuthExpirationService } from './websocket/auth/auth-expiration.service.js';
import type { IRateLimiterService } from './websocket/rate-limiter/rate-limiter.service.interface.js';
import { RateLimiterService } from './websocket/rate-limiter/rate-limiter.service.js';
import type { IConnectionLimiterService } from './websocket/connection/connection-limiter/connection-limiter.service.interface.js';
import { ConnectionLimiterService } from './websocket/connection/connection-limiter/connection-limiter.service.js';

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
	bind<IWebSocketService>(TYPES.IWebSocketService).to(WebSocketService).inSingletonScope();
	bind<IConnectionService>(TYPES.IConnectionsService).to(ConnectionService).inSingletonScope();
	bind<IHeartbeatService>(TYPES.IHeartbeatService).to(HeartbeatService).inSingletonScope();
	bind<IWsAuthService>(TYPES.IWsAuthService).to(WsAuthService).inSingletonScope();
	bind<IAuthExpirationService>(TYPES.IAuthExpirationService)
		.to(AuthExpirationService)
		.inSingletonScope();
	bind<IRateLimiterService>(TYPES.IRateLimiterService).to(RateLimiterService).inSingletonScope();
	bind<IConnectionLimiterService>(TYPES.IConnectionLimiterService)
		.to(ConnectionLimiterService)
		.inSingletonScope();
});

export interface IBootstrapReturn {
	app: App;
	appContainer: Container;
}
/**
 * Реєструє обробники системних сигналів
 * для контрольованого завершення застосунку.
 */
function registerShutdownHandlers(app: App): void {
	let isShuttingdown = false;
	/**
	 * Обробляє отриманий системний сигнал.
	 */
	async function handleShutdown(signal: NodeJS.Signals): Promise<void> {
		if (isShuttingdown) return;
		isShuttingdown = true;
		console.log(`Received ${signal}`);

		// Максимальний час завершення роботи
		// всього застосунку.
		const shutdownTimeoutMs = 15_000;
		const timeout = setTimeout(() => {
			console.error('Application shutdown timeout');
			process.exit(1);
		}, shutdownTimeoutMs);

		timeout.unref();
		try {
			await app.shutdown();
			process.exitCode = 0;
		} catch (error) {
			console.error('Application shutdown failed:', error);
			process.exitCode = 1;
			return;
		}
		clearTimeout(timeout);
	}
	process.on('SIGINT', () => {
		void handleShutdown('SIGINT');
	});
	process.on('SIGTERM', () => {
		void handleShutdown('SIGTERM');
	});
}

function bootstrap(): IBootstrapReturn {
	const appContainer = new Container();
	appContainer.load(appBindings);
	const app = appContainer.get<App>(TYPES.Apllication);
	registerShutdownHandlers(app);
	app.initApp();
	return { app, appContainer };
}
export const { app, appContainer } = bootstrap();
