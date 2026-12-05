import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterAll, expect, it } from 'vitest';
import { checkProjects, generateProjects } from '../../src/cli';

let cwd = '';
afterAll(async () => {
  if (cwd) await rm(cwd, { recursive: true, force: true });
});

it('generates and checks source-backed bindings using configured adapters', async () => {
  cwd = await mkdtemp(join(tmpdir(), 'luqu-generated-'));
  await writeFile(join(cwd, 'package.json'), '{"type":"module"}');
  const entry = resolve('packages/luqu/src/index.ts');
  const source = 'root0/api.ts';
  const schema = `${source}#/string`;
  const contract = {
    version: 1,
    protocol: 'http',
    sources: [{ id: source, sha256: 'a'.repeat(64) }],
    schemas: [{ id: schema, source, pointer: '/string', schema: { type: 'string' } }],
    operations: [
      {
        id: 'get',
        method: 'GET',
        path: '/users',
        parameters: [],
        responses: [{ status: 200, schema }],
        source,
        pointer: '/get',
      },
    ],
  };
  await writeFile(
    join(cwd, 'luqu.config.ts'),
    `
    import { luqu, external } from ${JSON.stringify(entry)};
    const adapters = [{ kind: 'custom', version: '1', fingerprint: async () => undefined,
      discover: async () => ({ contract: ${JSON.stringify(contract)} }) }];
    export default Object.assign(luqu.bind('api', external({ url: 'http://example.test' }),
      { source: { kind: 'custom' } }), { adapters });
  `,
  );
  expect(await checkProjects({ cwd })).toEqual([
    { project: 'api', stale: ['.luqu/api/contract.ts'] },
  ]);
  expect(await generateProjects({ cwd, project: 'api' })).toEqual([
    { project: 'api', files: ['.luqu/api/contract.ts'] },
  ]);
  const file = join(cwd, '.luqu/api/contract.ts');
  expect(await readFile(file, 'utf8')).toContain('get');
  expect(await checkProjects({ cwd })).toEqual([{ project: 'api', stale: [] }]);
  await writeFile(file, 'stale');
  expect(await checkProjects({ cwd })).toEqual([
    { project: 'api', stale: ['.luqu/api/contract.ts'] },
  ]);
  await expect(generateProjects({ cwd, project: 'unknown' })).rejects.toThrow(
    'Unknown source binding',
  );
});
