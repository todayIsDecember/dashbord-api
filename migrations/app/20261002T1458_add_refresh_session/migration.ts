#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/855e964baf07524c5f68edabef22fed66def58a4b38cd2aef10d62f82dcaddcc/contract';
import startContract from '../../snapshots/855e964baf07524c5f68edabef22fed66def58a4b38cd2aef10d62f82dcaddcc/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/f54092a49bf96eff33022c43e59629795bf06e78452fb6bd3d2e0373fc433d6b/contract';
import endContract from '../../snapshots/f54092a49bf96eff33022c43e59629795bf06e78452fb6bd3d2e0373fc433d6b/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, fn, primaryKey } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'refreshSession',
        columns: [
          col('createdAt', 'timestamptz', {
            notNull: true,
            default: fn('now()'),
            codecRef: { codecId: 'pg/timestamptz-string@1' },
          }),
          col('expiresAt', 'timestamptz', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-string@1' },
          }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('jti', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('tokenHash', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('user_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addUnique({
        schema: 'public',
        table: 'refreshSession',
        constraint: 'refreshSession_jti_key',
        columns: ['jti'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'refreshSession',
        index: 'refreshSession_user_id_idx_6c952402',
        columns: ['user_id'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'refreshSession',
        foreignKey: {
          name: 'refreshSession_user_id_fkey',
          columns: ['user_id'],
          references: { schema: 'public', table: 'usersModel', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
