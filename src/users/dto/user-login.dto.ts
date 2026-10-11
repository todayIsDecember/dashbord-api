import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class USerLoginDto {
	@Transform(({ value }) => value.trim())
	@IsEmail({}, { message: 'Не правильно переданий email' })
	@IsNotEmpty({ message: 'email не може бути порожнім' })
	email: string;

	@IsString({ message: 'Пароль повинен бути рядком' })
	@IsNotEmpty({ message: 'Пароль не може бути порожнім' })
	password: string;
}
