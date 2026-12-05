import { external } from '@luqu/runtime';
import type { Importer } from '@luqu/runtime';
import { expect, it } from 'vitest';
import { luqu } from '../../src/environment';

const importer = {
  resources: {
    db: external({ host: '127.0.0.1', port: '5432' }),
    cache: external({ host: '127.0.0.1' }),
  },
} satisfies Importer<{
  db: { host: string; port: string };
  cache: { host: string };
}>;

it('binds every imported resource under its name', async () => {
  await using run = await luqu.use(importer).start(['db', 'cache']);
  expect(run.db.port).toBe('5432');
  expect(run.cache.host).toBe('127.0.0.1');
});

it('rejects an imported name that is already bound', () => {
  expect(() => luqu.bind('db', external({ url: 'x' })).use(importer)).toThrow(
    'Cannot import "db": it is already bound',
  );
});
