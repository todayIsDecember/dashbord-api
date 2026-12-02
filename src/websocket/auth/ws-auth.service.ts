import { inject, injectable } from 'inversify';
import type { IncomingMessage } from 'node:http';
import { TYPES } from '../../types';
import type { IAuthService } from '../../auth/auth.service.interface';
import type { IUsersRepository } from '../../users/users.repository.interface';
import type { IWsAuthService, WsAuthenticatedUser } from './ws-auth.service.interface';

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
			throw new Error('User not found');
		}
		return {
			userId: user.id,
			userName: user.name,
			role: user.role,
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
			throw new Error('Authorization header is missing');
		}
		const [schema, token, ...rest] = authorization.trim().split(/\s+/);
		if (schema?.toLowerCase() !== 'bearer' || !token || rest.length > 0) {
			throw new Error('Invalid authorization header');
		}
		return token;
	}
}
