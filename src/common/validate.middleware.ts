import type { Request, Response, NextFunction } from 'express';
import type { IMiddleware } from './middleware.interface.js';
import { plainToInstance, type ClassConstructor } from 'class-transformer';
import { validate, ValidationError } from 'class-validator';

export class ValidateMiddleware implements IMiddleware {
	constructor(private readonly classToValidate: ClassConstructor<object>) {}

	async execute(req: Request, res: Response, next: NextFunction): Promise<void> {
		const instanses = plainToInstance(this.classToValidate, req.body);
		const errors: ValidationError[] = await validate(instanses);
		if (errors.length > 0) {
			res.status(422).send(errors);
		}
		req.body = instanses;
		next();
	}
}
