import { inject, injectable } from 'inversify';
import type { IRefreshSessionRepository } from './refreshSession.repository.interface';
import { TYPES } from '../../types';
import type { Database } from '../../prisma/db';
import type { RefreshSessionType } from './refreshSession.types';
import type { RefreshSessionEntity } from './refreshSession.entity';

@injectable()
export class RefreshSessionRepository implements IRefreshSessionRepository {
	constructor(@inject(TYPES.DataBase) private db: Database) {}

	async create({
		userId,
		expiresAt,
		tokenHash,
		jti,
	}: RefreshSessionEntity): Promise<RefreshSessionType> {
		return this.db.orm.public.RefreshSession.create({
			user_id: userId,
			jti,
			expiresAt,
			tokenHash,
		});
	}

	async findByJti(jti: string): Promise<RefreshSessionType | null> {
		return this.db.orm.public.RefreshSession.where({ jti }).first();
	}
	async deleteByJti(jti: string): Promise<void> {
		await this.db.orm.public.RefreshSession.where({ jti }).delete();
	}
	async deleteAllByUserId(userId: number): Promise<void> {
		await this.db.orm.public.RefreshSession.where({ user_id: userId }).deleteAll();
	}
}
