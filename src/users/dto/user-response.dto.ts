import type { UserModel } from '../users.types';

export type UserResponseDto = Pick<
	UserModel,
	'id' | 'name' | 'email' | 'role' | 'createdAt' | 'updatedAt'
>;
