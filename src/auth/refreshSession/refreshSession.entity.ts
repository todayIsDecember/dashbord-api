import { createHash } from 'node:crypto';

export class RefreshSessionEntity {
	private _token: string;
	constructor(
		private readonly _userId: number,
		private readonly _jti: string,
		private readonly _expiresAt: string,
		private _tokenHash?: string,
	) {
		if (this._tokenHash) {
			this._token = this._tokenHash;
		}
	}
	get userId(): number {
		return this._userId;
	}
	get jti(): string {
		return this._jti;
	}
	get tokenHash(): string {
		return this._token;
	}
	get expiresAt(): string {
		return this._expiresAt;
	}

	private hashToken(token: string): string {
		return createHash('sha256').update(token).digest('hex');
	}
	public setTokenHash(token: string): void {
		this._token = this.hashToken(token);
	}

	public compareToken(token: string): boolean {
		const hash = this.hashToken(token);
		return hash === this._token;
	}
}
