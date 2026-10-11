import { inject, injectable } from 'inversify';
import type { IJWTService } from './jwt.service.interface';
import jwt from 'jsonwebtoken';
import { TYPES } from '../types';
import type { ILogger } from '../logger/logger.interface';
import type { JwtPayload, SignOptions } from 'jsonwebtoken';

@injectable()
export class JWTService implements IJWTService {
	constructor(@inject(TYPES.ILogger) private logger: ILogger) {}
	public async sign<T extends JwtPayload>(
		payload: T,
		secret: string,
		expiresIn: NonNullable<SignOptions['expiresIn']>,
	): Promise<string> {
		return new Promise((resolve, reject) => {
			jwt.sign(
				payload,
				secret,
				{
					expiresIn,
					algorithm: 'HS256',
				},
				(err, token) => {
					if (err) {
						this.logger.error('[AUTH] ' + err.message);
						return reject(err);
					}
					this.logger.log('[AUTH] запис токена пройшла успішно');
					resolve(token as string);
				},
			);
		});
	}

	public async verify<T extends JwtPayload>(token: string, secret: string): Promise<T> {
		return new Promise((resolve, reject) => {
			jwt.verify(token, secret, { algorithms: ['HS256'] }, (err, decoded) => {
				if (err || !decoded || typeof decoded === 'string') {
					this.logger.error('[AUTH] ' + err?.message);
					return reject(err ?? new Error('Invalid JWT payload'));
				}
				this.logger.log('[AUTH] перевірка токена пройшла успішно');
				resolve(decoded as T);
			});
		});
	}
}
