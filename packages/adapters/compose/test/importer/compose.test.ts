import { expect, it } from 'vitest';
import { compose } from '../../src/importer';

it('imports services without starting a stack', () => {
  const importer = compose({ services: { redis: { image: 'redis:7', ports: ['16379:6379'] } } });
  expect(importer.kind).toBe('luqu.compose');
  expect(importer.topology.services.redis?.ports).toEqual([6379]);
  expect(importer.resources.redis?.provider.outputs).toEqual(['host', 'port', 'port6379']);
});
