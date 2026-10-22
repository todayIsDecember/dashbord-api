import type { NextFunction, Request, Response } from 'express';
export interface IUserController {
    login: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    register: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    info: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    refresh: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    logout: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    logoutAll: (req: Request, res: Response, next: NextFunction) => Promise<void>;
}
//# sourceMappingURL=users.controller.interface.d.ts.map