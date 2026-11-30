import { Container } from 'inversify';
import type { IConfigService } from '../config/config.service.interface';
import type { IUsersRepository } from './users.repository.interface';
import { jest } from '@jest/globals';
import type { IUserService } from './users.service.interface';
import { TYPES } from '../types';
import { UsersService } from './users.service';
import type { UserModel } from './users.types';
import type { UserRegisterDto } from './dto/user-register.dto';
import { USerLoginDto } from './dto/user-login.dto';

const configServiceMock: IConfigService = {
	get: jest.fn<IConfigService['get']>(),
};
const usersRepositoryMock: IUsersRepository = {
	create: jest.fn<IUsersRepository['create']>(),
	findByEmail: jest.fn<IUsersRepository['findByEmail']>(),
	findById: jest.fn<IUsersRepository['findById']>(),
};

const container = new Container();
let configService: IConfigService;
let usersRepository: IUsersRepository;
let usersService: IUserService;

let createdUser: UserModel | null;

beforeAll(() => {
	container.bind<IUserService>(TYPES.IUserService).to(UsersService);
	container.bind<IConfigService>(TYPES.IConfigService).toConstantValue(configServiceMock);
	container.bind<IUsersRepository>(TYPES.IUserRepository).toConstantValue(usersRepositoryMock);

	configService = container.get<IConfigService>(TYPES.IConfigService);
	usersRepository = container.get<IUsersRepository>(TYPES.IUserRepository);
	usersService = container.get<IUserService>(TYPES.IUserService);
});

describe('USER SERVICE', () => {
	it('CREATE', async () => {
		configService.get = jest.fn<IConfigService['get']>().mockReturnValueOnce('1');
		usersRepository.create = jest
			.fn<IUsersRepository['create']>()
			.mockImplementationOnce(async (user: UserRegisterDto): Promise<UserModel> => ({
				name: user.name,
				email: user.email,
				password: user.password,
				id: 1,
				role: 'USER',
				createdAt: String(Date.now()),
				updatedAt: String(Date.now()),
			}));

		createdUser = await usersService.createUser({ name: 'Roman', email: 'r@r.com', password: '1' });
		expect(createdUser?.id).toEqual(1);
		expect(createdUser?.password).not.toEqual('1');
	});

	it('VALIDATE USER SUCCESS', async () => {
		usersRepository.findByEmail = jest
			.fn<IUsersRepository['findByEmail']>()
			.mockImplementationOnce(async (email: string): Promise<UserModel | null> => createdUser);
		const validatedUser = await usersService.validateUser({
			email: 'r@r.com',
			password: '1',
		});

		expect(validatedUser).toEqual(createdUser);
	});

	it('VALIDATE USER - wrong password', async () => {
		usersRepository.findByEmail = jest
			.fn<IUsersRepository['findByEmail']>()
			.mockImplementationOnce(async (email: string): Promise<UserModel | null> => createdUser);
		const validatedUser = await usersService.validateUser({
			email: 'r@r.com',
			password: '2',
		});
		expect(validatedUser).toBeNull();
	});

	it('VALIDATE USER - wrong user', async () => {
		usersRepository.findByEmail = jest
			.fn<IUsersRepository['findByEmail']>()
			.mockImplementationOnce(async (email: string): Promise<UserModel | null> => null);
		const validatedUser = await usersService.validateUser({
			email: 'r@r.com',
			password: '1',
		});
		expect(validatedUser).toBeNull();
	});
});
