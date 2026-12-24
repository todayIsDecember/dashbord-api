export interface TokenBucket {
	/** Поточна кількість доступних токенів. */
	tokens: number;
	/** Час останнього розрахунку поповнення в мілісекундах. */
	lastRefillAt: number;
}
