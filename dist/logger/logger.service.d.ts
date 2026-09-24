import { Logger } from 'tslog';
import type { ILogger } from './logger.interface.js';
import 'reflect-metadata';
declare class LoggerService implements ILogger {
    logger: Logger<unknown>;
    constructor();
    log(...args: Parameters<typeof this.logger.info>): void;
    error(...args: Parameters<typeof this.logger.error>): void;
    warn(...args: Parameters<typeof this.logger.warn>): void;
}
export { LoggerService };
//# sourceMappingURL=logger.service.d.ts.map