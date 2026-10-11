import type {
	AccessJWTPayload,
	AccessTokenInput,
	RefreshJWTPayload,
	RefreshTokenInput,
} from './jwt.types';
import type { RefreshSessionType } from './refreshSession/refreshSession.types';

export interface IAuthService {
	createAccessToken: (payload: AccessTokenInput) => Promise<string>;
	createRefreshToken: (payload: RefreshTokenInput) => Promise<string>;
	verifyAccessToken: (token: string) => Promise<AccessJWTPayload>;
	verifyRefreshToken: (token: string) => Promise<RefreshJWTPayload>;
	rotateRefreshToken: (refreshToken: string) => Promise<RefreshJWTPayload>;
	logout: (refreshToken: string) => Promise<void>;
	logoutAll: (userId: string) => Promise<void>;
}
