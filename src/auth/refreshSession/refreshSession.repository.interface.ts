import type { RefreshSessionEntity } from './refreshSession.entity';
import type { RefreshSessionType } from './refreshSession.types';

export interface IRefreshSessionRepository {
	create: (session: RefreshSessionEntity) => Promise<RefreshSessionType>;
	findByJti: (jti: string) => Promise<RefreshSessionType | null>;
	deleteByJti: (jti: string) => Promise<void>;
	deleteAllByUserId: (userId: number) => Promise<void>;
}
