import { inject, injectable } from 'inversify';
import type { USerLoginDto } from './dto/user-login.dto.js';
import type { UserRegisterDto } from './dto/user-register.dto.js';
import { User } from './user.entity.js';
import type { User as UserType } from './users.types.js';
import type { IUserService } from './users.service.interface.js';
import { TYPES } from '../types.js';
import type { IUsersRepository } from './users.repository.interface.js';
import type { IConfigService } from '../config/config.service.interface.js';

@injectable()
export class UsersService implements IUserService {
	constructor(
		@inject(TYPES.IUserRepository) private userRepository: IUsersRepository,
		@inject(TYPES.IConfigService) private configService: IConfigService,
	) {}
	async createUser(dto: UserRegisterDto): Promise<UserType | null> {
		const newUser = new User(dto.email, dto.name);
		const salt = this.configService.get('SALT');
		await newUser.setPasswordHash(dto.password, Number(salt));
		const existedUser = await this.userRepository.findByEmail(dto.email);
		if (existedUser) {
			return null;
		}
		return this.userRepository.create(newUser);
	}
	async validateUser({ email, password }: USerLoginDto): Promise<UserType | null> {
		const existedUser = await this.userRepository.findByEmail(email);
		if (!existedUser) {
			return null;
		}
		const newUser = new User(existedUser.email, existedUser.name, existedUser.password);
		const isPasswordCorrect = await newUser.comparePassword(password);
		if (!isPasswordCorrect) {
			return null;
		}
		return existedUser;
	}

	async getUser(id: string): Promise<UserType | null> {
		const existedUser = await this.userRepository.findById(Number(id));
		if (!existedUser) {
			return null;
		}
		return existedUser;
	}
}
