import { injectable } from 'inversify';
import type { USerLoginDto } from './dto/user-login.dto.js';
import type { UserRegisterDto } from './dto/user-register.dto.js';
import { User } from './user.entity.js';
import type { IUserService } from './users.service.interface.js';

@injectable()
export class UserService implements IUserService {
	async createUser(dto: UserRegisterDto): Promise<User | null> {
		const newUser = new User(dto.email, dto.name);
		const salt = process.env.SALT;
		await newUser.setPasswordHash(dto.password, Number(salt));
		return newUser;
	}
	async validateUser(dto: USerLoginDto): Promise<boolean> {
		return true;
	}
}
