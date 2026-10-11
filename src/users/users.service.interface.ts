import type { USerLoginDto } from './dto/user-login.dto.js';
import type { UserRegisterDto } from './dto/user-register.dto.js';
import type { User as UserType } from './users.types.js';

export interface IUserService {
	createUser(dto: UserRegisterDto): Promise<UserType | null>;
	validateUser(dto: USerLoginDto): Promise<UserType | null>;
	getUser(id: string): Promise<UserType | null>;
}
