import type { UserRegisterDto } from './dto/user-register.dto';
import type { UserModel } from './users.types';

export class IUsersRepository {
	create: (user: UserRegisterDto) => Promise<UserModel>;
	findByEmail: (email: string) => Promise<UserModel | null>;
	findById: (id: number) => Promise<UserModel | null>;
}
