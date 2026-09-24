import type { NextFunction, Request, Response } from 'express';
export interface IUserController {
    login: (req: Request, res: Response, next: NextFunction) => void;
    register: (req: Request, res: Response, next: NextFunction) => void;
}
//# sourceMappingURL=users.controller.interface.d.ts.map