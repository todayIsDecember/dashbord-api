export interface ILogger {
    logger: unknown;
    log: (...args: [message: string, ...args: unknown[]]) => void;
    warn: (...args: [message: string, ...args: unknown[]]) => void;
    error: (...args: [message: string, ...args: unknown[]]) => void;
}
//# sourceMappingURL=logger.interface.d.ts.map