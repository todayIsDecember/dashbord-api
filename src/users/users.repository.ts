import { inject, injectable } from 'inversify';
import type { UserRegisterDto } from './dto/user-register.dto';
import type { IUsersRepository } from './users.repository.interface';
import type { UserModel } from './users.types';
import { TYPES } from '../types';
import type { Database } from '../prisma/db';

injectable();
export class UsersRepository implements IUsersRepository {
	constructor(@inject(TYPES.DataBase) private db: Database) {}
	async create({ name, email, password }: UserRegisterDto): Promise<UserModel> {
		return this.db.orm.public.UsersModel.create({
			name,
			email,
			password,
		});
	}

	async findByEmail(email: string): Promise<UserModel | null> {
		return this.db.orm.public.UsersModel.where({ email }).first();
	}

	async findById(id: number): Promise<UserModel | null> {
		return this.db.orm.public.UsersModel.where({ id }).first();
	}
}
