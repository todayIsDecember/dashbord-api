export interface IRateLimiterService {
	/** Перевіряє доступність токена та витрачає його. */
	consume(clientIp: string): boolean;
	/** Запускає періодичне очищення неактивних відер. */
	start(): void;
	/** Зупиняє очищення та звільняє ресурси. */
	stop(): void;
}
