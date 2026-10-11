import { IsNotEmpty, IsString } from 'class-validator';

export class RefreshTokenDto {
	@IsString({ message: 'Пароль повинен бути рядком' })
	@IsNotEmpty({ message: 'Пароль не може бути порожнім' })
	refreshToken: string;
}
