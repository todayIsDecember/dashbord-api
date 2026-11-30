import type { Models } from '../prisma/contract.js';
import type { Scalars } from '@prisma/orm-postgres/family-contract/types';

export type UserModel = Scalars<Models.public_UsersModel>;
