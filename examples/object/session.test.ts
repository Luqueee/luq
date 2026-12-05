import { expect } from 'vitest';
import { vitest } from 'luqu/vitest';
import lq from './luqu.config';

const test = lq.test(vitest);
const seen: { run?: string; scratch?: string } = {};

test(
  'the first test records what it was given',
  { needs: ['run', 'scratch'] },
  ({ run, scratch }) => {
    seen.run = run.id;
    seen.scratch = scratch.dir;
  },
);

test(
  'a session value is shared, a test value is not',
  { needs: ['run', 'scratch'] },
  ({ run, scratch }) => {
    expect(run.id).toBe(seen.run);
    expect(scratch.dir).not.toBe(seen.scratch);
  },
);
