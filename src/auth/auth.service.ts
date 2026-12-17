import { randomUUID } from 'node:crypto';
import { inject, injectable } from 'inversify';
import type { IAuthService } from './auth.service.interface';
import { TYPES } from '../types';
import type { IJWTService } from './jwt.service.interface';
import type { IConfigService } from '../config/config.service.interface';
import type {
	AccessJWTPayload,
	AccessTokenInput,
	RefreshJWTPayload,
	RefreshTokenInput,
	AccessTokenSigningPayload,
} from './jwt.types';
import type { IRefreshSessionRepository } from './refreshSession/refreshSession.repository.interface';
import { RefreshSessionEntity } from './refreshSession/refreshSession.entity';
import type { RefreshSessionType } from './refreshSession/refreshSession.types';
import { HTTPError } from '../errors/http-error.class';
import type { JwtPayload } from 'jsonwebtoken';
import jwt from 'jsonwebtoken';

@injectable()
export class AuthService implements IAuthService {
	private readonly accessSecret: string;
	private readonly refreshSecret: string;
	constructor(
		@inject(TYPES.IJWTService) private jwtService: IJWTService,
		@inject(TYPES.IConfigService) private configService: IConfigService,
		@inject(TYPES.IRefreshSessionRepository)
		private refreshSessionRepository: IRefreshSessionRepository,
	) {
		this.accessSecret = this.configService.get('JWT_ACCESS_SECRET');
		this.refreshSecret = this.configService.get('JWT_REFRESH_SECRET');
	}

	async createAccessToken(payload: AccessTokenInput): Promise<string> {
		const newPayload: AccessTokenSigningPayload = { ...payload, type: 'ACCESS' };
		return this.jwtService.sign(newPayload, this.accessSecret, '15m');
	}
	async createRefreshToken(payload: RefreshTokenInput): Promise<string> {
		const jti = randomUUID();
		const newPayload: RefreshJWTPayload = { ...payload, type: 'REFRESH', jti };
		const refreshToken = await this.jwtService.sign(newPayload, this.refreshSecret, '30d');
		const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
		const session = new RefreshSessionEntity(Number(payload.sub), jti, expiresAt);
		session.setTokenHash(refreshToken);
		await this.refreshSessionRepository.create(session);
		return refreshToken;
	}

	public async verifyAccessToken(token: string): Promise<AccessJWTPayload> {
		try {
			const payload = await this.jwtService.verify<JwtPayload>(token, this.accessSecret);

			// Перевіряємо структуру та значення JWT payload.
			if (!this.isAccessTokenPayload(payload)) {
				throw new HTTPError(401, 'Недійсний access token', '[AuthService]');
			}

			return payload;
		} catch (error: unknown) {
			// Перетворюємо помилки JWT на помилки нашого застосунку.
			if (error instanceof jwt.JsonWebTokenError) {
				throw new HTTPError(401, 'Недійсний access token', '[AuthService]');
			}

			// Не приховуємо інші непередбачені помилки.
			throw error;
		}
	}
	async verifyRefreshToken(token: string): Promise<RefreshJWTPayload> {
		return this.jwtService.verify(token, this.refreshSecret);
	}

	async rotateRefreshToken(refreshToken: string): Promise<RefreshJWTPayload> {
		const payload = await this.verifyRefreshToken(refreshToken);
		const jti = payload.jti;
		const session = await this.refreshSessionRepository.findByJti(jti);
		if (!session) {
			throw new HTTPError(401, 'Недійсний refresh token', '[AuthService]');
		}
		const newSession = new RefreshSessionEntity(
			session.user_id,
			session.jti,
			session.expiresAt,
			session.tokenHash,
		);

		const equalTokens = newSession.compareToken(refreshToken);
		if (!equalTokens) {
			throw new HTTPError(401, 'Недійсний refresh token', '[AuthService]');
		}
		await this.refreshSessionRepository.deleteByJti(jti);
		return payload;
	}
	async logout(refreshToken: string): Promise<void> {
		const payload = await this.verifyRefreshToken(refreshToken);
		if (!payload) {
			throw new HTTPError(401, 'Недійсний refresh token', '[AuthService]');
		}
		return this.refreshSessionRepository.deleteByJti(payload.jti);
	}
	async logoutAll(userId: string): Promise<void> {
		await this.refreshSessionRepository.deleteAllByUserId(Number(userId));
	}
	private isAccessTokenPayload(payload: JwtPayload): payload is AccessJWTPayload {
		return (
			payload.type === 'ACCESS' &&
			typeof payload.sub === 'string' &&
			/^[1-9]\d*$/.test(payload.sub) &&
			Number.isSafeInteger(Number(payload.sub)) &&
			(payload.role === 'USER' || payload.role === 'ADMIN') &&
			typeof payload.exp === 'number' &&
			Number.isFinite(payload.exp) &&
			payload.exp > Date.now() / 1000
		);
	}
}
