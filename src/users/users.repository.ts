import { inject, injectable } from 'inversify';
import type { UserRegisterDto } from './dto/user-register.dto';
import type { IUsersRepository } from './users.repository.interface';
import type { User } from './users.types';
import { TYPES } from '../types';
import type { Database } from '../prisma/db';

injectable();
export class UsersRepository implements IUsersRepository {
	constructor(@inject(TYPES.DataBase) private db: Database) {}
	async create({ name, email, password }: UserRegisterDto): Promise<User> {
		return this.db.orm.public.UsersModel.create({
			name,
			email,
			password,
		});
	}

	async findByEmail(email: string): Promise<User | null> {
		return this.db.orm.public.UsersModel.where({ email }).first();
	}

	async findById(id: number): Promise<User | null> {
		return this.db.orm.public.UsersModel.where({ id }).first();
	}
}
