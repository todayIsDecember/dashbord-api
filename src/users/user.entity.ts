import { hash, compare } from 'bcryptjs';

export enum UserRole {
	USER = 'USER',
	ADMIN = 'ADMIN',
}

export class User {
	private _password: string;
	constructor(
		private readonly _email: string,
		private readonly _name: string,
		private readonly passwordhash?: string,
		private readonly _role = UserRole.USER,
	) {
		if (this.passwordhash) {
			this._password = this.passwordhash;
		}
	}

	get email(): string {
		return this._email;
	}
	get name(): string {
		return this._name;
	}

	get password(): string {
		return this._password;
	}

	get role(): string {
		return this._role;
	}

	public async setPasswordHash(pass: string, salt: number): Promise<void> {
		this._password = await hash(pass, salt);
	}

	public async comparePassword(pass: string): Promise<boolean> {
		return compare(pass, this._password);
	}
}
