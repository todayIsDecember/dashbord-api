import { inject, injectable } from 'inversify';
import type { IMiddleware } from './middleware.interface';
import type { Request, Response, NextFunction } from 'express';
import { TYPES } from '../types';
import type { ILogger } from '../logger/logger.interface';
import type { IConfigService } from '../config/config.service.interface';

@injectable()
export class CsrfMiddleware implements IMiddleware {
	private allowedOrigins: string[];
	constructor(
		@inject(TYPES.ILogger) private logger: ILogger,
		@inject(TYPES.IConfigService) private readonly configService: IConfigService,
	) {
		this.allowedOrigins = this.allowedOrigins =
			this.configService.get('ENVIRONMENT') === 'development'
				? ['http://127.0.0.1:5500', 'http://localhost:5500']
				: this.configService
						.get('ORIGINS')
						.split(',')
						.map((origin: string) => origin.trim());
	}

	async execute(req: Request, res: Response, next: NextFunction): Promise<void> {
		const origin = req.get('Origin');
		console.log('Environment:', this.configService.get('ENVIRONMENT'));
		console.log('Request Origin:', origin);
		console.log('Allowed Origins:', this.allowedOrigins);
		console.log('Is Allowed:', this.allowedOrigins.includes(origin ?? ''));
		if (!origin || !this.allowedOrigins.some((or) => or === origin)) {
			this.logger.error('[CSRF] validation failed');
			res.status(403).json({
				message: 'CSRF validation failed',
			});
			return;
		}
		this.logger.log('[CSRF] validation success');
		next();
	}
}
