import { inject, injectable } from 'inversify';
import type { IncomingMessage } from 'node:http';
import { TYPES } from '../../types';
import type { IAuthService } from '../../auth/auth.service.interface';
import type { IUsersRepository } from '../../users/users.repository.interface';
import type { IWsAuthService, WsAuthenticatedUser } from './ws-auth.service.interface';
import { HTTPError } from '../../errors/http-error.class';

@injectable()
export class WsAuthService implements IWsAuthService {
	constructor(
		@inject(TYPES.IAuthService) private readonly authService: IAuthService,
		@inject(TYPES.IUserRepository) private readonly usersRepository: IUsersRepository,
	) {}

	public async authenticate(request: IncomingMessage): Promise<WsAuthenticatedUser> {
		const token = this.extractAccessToken(request);
		const payload = await this.authService.verifyAccessToken(token);
		const userId = Number(payload.sub);
		const user = await this.usersRepository.findById(userId);
		if (!user) {
			throw new HTTPError(401, 'User not found', '[WsAuthService]');
		}
		const authExpiresAt = payload.exp * 1000;
		if (Date.now() >= authExpiresAt) {
			throw new HTTPError(401, 'Access token expired', '[WsAuthService]');
		}
		return {
			userId: user.id,
			userName: user.name,
			role: user.role,
			authExpiresAt,
		};
	}

	/**
	 * Отримує Access Token із заголовка Authorization.
	 *
	 * @param request - Початковий HTTP Upgrade Request.
	 * @returns Access Token.
	 * @throws Помилку, якщо заголовок відсутній
	 * або має неправильний формат.
	 */

	private extractAccessToken(request: IncomingMessage): string {
		const authorization = request.headers.authorization;
		if (!authorization) {
			throw new HTTPError(401, 'Authorization header is missing', 'WsAuthService');
		}
		const [schema, token, ...rest] = authorization.trim().split(/\s+/);
		if (schema?.toLowerCase() !== 'bearer' || !token || rest.length > 0) {
			throw new HTTPError(401, 'invalid authorization header', '[WsAuthService]');
		}
		return token;
	}
}
