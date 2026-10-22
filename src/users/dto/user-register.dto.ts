import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class UserRegisterDto {
	@Transform(({ value }) => value.trim())
	@IsEmail({}, { message: 'Не правильно переданий email' })
	@IsNotEmpty({ message: 'email не може бути порожнім' })
	email: string;

	@IsString({ message: 'Пароль повинен бути рядком' })
	@IsNotEmpty({ message: 'Пароль не може бути порожнім' })
	password: string;

	@Transform(({ value }) => value.charAt(0).toUpperCase() + value.slice(1))
	@IsString({ message: 'ім`я повинен бути рядком' })
	@IsNotEmpty({ message: 'ім`я не може бути порожнім' })
	name: string;
}
