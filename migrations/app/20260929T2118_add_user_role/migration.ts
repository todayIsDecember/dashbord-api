#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/855e964baf07524c5f68edabef22fed66def58a4b38cd2aef10d62f82dcaddcc/contract';
import endContract from '../../snapshots/855e964baf07524c5f68edabef22fed66def58a4b38cd2aef10d62f82dcaddcc/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/b6646b304451f14a8e12dec53c901b4899c94e95eafd150a890c7c02381d5e5c/contract';
import startContract from '../../snapshots/b6646b304451f14a8e12dec53c901b4899c94e95eafd150a890c7c02381d5e5c/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'usersModel',
        column: col('role', 'text', {
          notNull: true,
          default: lit('USER'),
          codecRef: { codecId: 'pg/text@1' },
        }),
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'usersModel',
        constraint: 'usersModel_role_check_1954e8c0',
        expression: "\"role\" IN ('USER', 'ADMIN')",
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
