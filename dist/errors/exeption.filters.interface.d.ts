import type { NextFunction, Request, Response } from 'express';
import type { HTTPError } from './http-error.class.js';
export interface IExeptionFilters {
    catch: (error: Error | HTTPError, req: Request, res: Response, next: NextFunction) => void;
}
//# sourceMappingURL=exeption.filters.interface.d.ts.map