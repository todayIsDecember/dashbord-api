#!/usr/bin/env -S node
import endContract from '../../snapshots/b6646b304451f14a8e12dec53c901b4899c94e95eafd150a890c7c02381d5e5c/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, fn, primaryKey } from '@prisma/orm-postgres/migration';
export default class M extends Migration {
    endContractJson = endContract;
    get operations() {
        return [
            this.createSchema({ schema: 'public' }),
            this.createTable({
                schema: 'public',
                table: 'usersModel',
                columns: [
                    col('createdAt', 'timestamptz', {
                        notNull: true,
                        default: fn('now()'),
                        codecRef: { codecId: 'pg/timestamptz-string@1' },
                    }),
                    col('email', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
                    col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
                    col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
                    col('password', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
                    col('updatedAt', 'timestamptz', {
                        notNull: true,
                        codecRef: { codecId: 'pg/timestamptz-string@1' },
                    }),
                ],
                constraints: [primaryKey(['id'])],
            }),
            this.addUnique({
                schema: 'public',
                table: 'usersModel',
                constraint: 'usersModel_email_key',
                columns: ['email'],
            }),
        ];
    }
}
MigrationCLI.run(import.meta.url, M);
//# sourceMappingURL=migration.js.map