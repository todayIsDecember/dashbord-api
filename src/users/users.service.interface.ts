import type { USerLoginDto } from './dto/user-login.dto.js';
import type { UserRegisterDto } from './dto/user-register.dto.js';
import type { UserModel } from './users.types.js';

export interface IUserService {
	createUser(dto: UserRegisterDto): Promise<UserModel | null>;
	validateUser(dto: USerLoginDto): Promise<UserModel | null>;
	getUser(id: string): Promise<UserModel | null>;
}
