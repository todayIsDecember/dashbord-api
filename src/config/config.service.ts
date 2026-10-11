import { inject, injectable } from 'inversify';
import type { IConfigService } from './config.service.interface';
import { TYPES } from '../types';
import type { ILogger } from '../logger/logger.interface';
import { config, type DotenvConfigOutput, type DotenvParseOutput } from 'dotenv';

@injectable()
export class ConfigService implements IConfigService {
	private config: DotenvParseOutput;
	constructor(@inject(TYPES.ILogger) private readonly logger: ILogger) {
		const result: DotenvConfigOutput = config();
		if (!result) {
			this.logger.error('[Config] Не вдалося прочитати файл .env');
		} else {
			this.logger.log('[Config] файл .env успішно загружений');
			this.config = result.parsed as DotenvParseOutput;
		}
	}

	get(key: string): string {
		return this.config[key] as string;
	}
}
