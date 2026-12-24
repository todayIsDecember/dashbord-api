import 'reflect-metadata';
import { RateLimiterService } from './rate-limiter.service';
import type { ILogger } from '../../logger/logger.interface';
import type { IConfigService } from '../../config/config.service.interface';
import assert from 'node:assert/strict';

const configStub: IConfigService = {
	get: (key: string): string => {
		if (key === 'MAX_RATE_LIMITER_BUCKETS') {
			return '3';
		}
		throw new Error(`Unexpected configuration key: ${key}`);
	},
};

const loggerStub: ILogger = {
	logger: null,
	log: (message, ...args) => console.log(message, ...args),
	warn: (message, ...args) => console.warn(message, ...args),
	error: (message, ...args) => console.error(message, ...args),
};

const rateLimiter = new RateLimiterService(loggerStub, configStub);

assert.equal(rateLimiter.consume('192.0.2.1'), true, 'First IP should be accepted');
assert.equal(rateLimiter.consume('192.0.2.2'), true, 'First IP should be accepted');
assert.equal(rateLimiter.consume('192.0.2.3'), true, 'First IP should be accepted');
assert.equal(rateLimiter.consume('192.0.2.4'), false, 'First IP should be accepted');
assert.equal(rateLimiter.consume('192.0.2.1'), true, 'First IP should be accepted');

for (let i = 0; i < 8; i++) {
	assert.equal(rateLimiter.consume('192.0.2.1'), true, 'First IP should be accepted');
}
assert.equal(rateLimiter.consume('192.0.2.1'), false, 'First IP should be accepted');
assert.equal(rateLimiter.consume('192.0.2.4'), false, 'First IP should be accepted');
assert.equal(rateLimiter.consume('192.0.2.1'), false, 'First IP should be accepted');
console.log('Capacity limit tests passed');
