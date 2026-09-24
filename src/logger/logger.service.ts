import { Logger } from 'tslog';
import type { ILogger } from './logger.interface.js';
import { injectable } from 'inversify';
import 'reflect-metadata';

@injectable()
class LoggerService implements ILogger {
	public logger: Logger<unknown>;
	constructor() {
		this.logger = new Logger({
			type: 'pretty',
			pretty: {
				timeZone: 'local',
				style: true,
				template: '{{dateIsoStr}} {{logLevelName}} {{name}}',
			},
		});
	}

	log(...args: Parameters<typeof this.logger.info>): void {
		this.logger.info(...args);
	}
	error(...args: Parameters<typeof this.logger.error>): void {
		this.logger.error(...args);
	}
	warn(...args: Parameters<typeof this.logger.warn>): void {
		this.logger.warn(...args);
	}
}

export { LoggerService };
