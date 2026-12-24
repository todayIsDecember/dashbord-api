import { inject, injectable } from 'inversify';
import type { IRateLimiterService } from './rate-limiter.service.interface';
import { TYPES } from '../../types';
import type { ILogger } from '../../logger/logger.interface';
import type { TokenBucket } from './rate-limiter.types';
import type { IConfigService } from '../../config/config.service.interface';
import { HTTPError } from '../../errors/http-error.class';

@injectable()
export class RateLimiterService implements IRateLimiterService {
	// Реєстр відер за IP-адресами
	private readonly buckets = new Map<string, TokenBucket>();
	// Максимальна місткість відра
	private readonly capacity: number = 10;
	// Кількість відновлених токенів за секунду
	private readonly refillRate: number = 10 / 60;
	// Періодичність очищення
	private readonly cleanupIntervalMs: number = 60_000;
	// Мінімальний час неактивності для видалення відра
	private readonly bucketTtlMs: number = 300_000;
	// Посилання на таймер очищення
	private cleanupTimer: NodeJS.Timeout | null = null;
	/** Максимальна кількість записів у реєстрі Token Buckets. */
	private readonly maxBuckets: number;

	constructor(
		@inject(TYPES.ILogger) private readonly logger: ILogger,
		@inject(TYPES.IConfigService) configService: IConfigService,
	) {
		const maxBuckets = Number(configService.get('MAX_RATE_LIMITER_BUCKETS'));
		if (!Number.isSafeInteger(maxBuckets) || maxBuckets <= 0) {
			throw new Error('Invalid MAX_RATE_LIMITER_BUCKETS configuration');
		}
		this.maxBuckets = maxBuckets;
	}

	consume(clientIp: string): boolean {
		const now = performance.now();
		let bucket = this.buckets.get(clientIp);
		if (!bucket) {
			if (this.buckets.size >= this.maxBuckets) return false;
			bucket = { tokens: this.capacity, lastRefillAt: now };
			this.buckets.set(clientIp, bucket);
		}
		this.refillBucket(bucket, now);
		if (bucket.tokens >= 1) {
			bucket.tokens -= 1;
			return true;
		}
		return false;
	}
	start(): void {
		if (this.cleanupTimer) return;
		this.cleanupTimer = setInterval(() => {
			this.cleanupBuckets();
		}, this.cleanupIntervalMs);
		this.logger.log('[RateLimiterService] Service started');
	}
	stop(): void {
		if (this.cleanupTimer) {
			clearInterval(this.cleanupTimer);
			this.cleanupTimer = null;
		}
		this.buckets.clear();
		this.logger.log('[RateLimiterService] Service stopped');
	}

	private refillBucket(bucket: TokenBucket, now: number): void {
		// Визначаємо, скільки секунд минуло.
		const elapsedSeconds = (now - bucket.lastRefillAt) / 1000;
		// Розраховуємо кількість відновлених токенів.
		const refilledTokens = elapsedSeconds * this.refillRate;
		// Не дозволяємо перевищити місткість відра.
		const availableTokens = Math.min(this.capacity, bucket.tokens + refilledTokens);
		bucket.tokens = availableTokens;
		bucket.lastRefillAt = now;
	}

	private cleanupBuckets(): void {
		const now = performance.now();
		for (const [clientIp, bucket] of this.buckets) {
			const inactivityTimeMs = now - bucket.lastRefillAt;
			if (inactivityTimeMs >= this.bucketTtlMs) {
				this.buckets.delete(clientIp);
			}
		}
	}
}
