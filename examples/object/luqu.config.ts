import { randomUUID } from 'node:crypto';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { external, luqu, ref, service } from 'luqu';

const lq = luqu
  // A database that already exists: borrowed, so Luqu never starts or stops it.
  .bind('db', external({ url: 'postgres://localhost:5432/app' }))
  // A service that receives the database URL through its environment.
  .bind('api', ({ db }) =>
    service({
      command: [process.execPath, fileURLToPath(new URL('../servers/echo.ts', import.meta.url))],
      env: { DATABASE_URL: ref(db, 'url') },
      ready: { type: 'http', path: '/health', timeoutMs: 5000 },
    }),
  )
  // A value of the `test` scope: every test gets its own directory, removed afterwards.
  .value(
    'scratch',
    async () => {
      const dir = await mkdtemp(join(tmpdir(), 'luqu-example-'));
      return { dir, [Symbol.asyncDispose]: () => rm(dir, { recursive: true, force: true }) };
    },
    { scope: 'test' },
  )
  // A value of the `session` scope: built once in each worker and shared by all its tests.
  .value('run', async () => ({ id: randomUUID(), [Symbol.asyncDispose]: async () => {} }), {
    scope: 'session',
  });

// `luqu test` reads the project from the default export.
export default lq;
