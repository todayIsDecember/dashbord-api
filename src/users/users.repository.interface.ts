import type { UserRegisterDto } from './dto/user-register.dto';
import type { User } from './users.types';

export class IUsersRepository {
	create: (user: UserRegisterDto) => Promise<User>;
	findByEmail: (email: string) => Promise<User | null>;
	findById: (id: number) => Promise<User | null>;
}
