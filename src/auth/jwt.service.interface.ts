import type { JwtPayload, SignOptions } from 'jsonwebtoken';

export interface IJWTService {
	sign: <T extends JwtPayload>(
		payload: T,
		secret: string,
		expiresIn: NonNullable<SignOptions['expiresIn']>,
	) => Promise<string>;
	verify: <T extends JwtPayload>(token: string, secret: string) => Promise<T>;
}
