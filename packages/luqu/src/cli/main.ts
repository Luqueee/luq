import {
  checkProjects,
  composeInfra,
  generateProjects,
  introspectProject,
  testProjects,
} from './commands';

const usage =
  'Usage: luqu <generate [name] [--check]|test [--runner=vitest|node:test]|introspect <name> [--check]|compose <name> <file>... [--check]> [project]';
const runners = ['vitest', 'node:test'] as const;
const runnerFlag = '--runner=';
/** What each command accepts: the `--check` flag, the `--runner` flag and how many names. */
const accepts = {
  generate: { check: true, runner: false, names: [0, 1] },
  test: { check: false, runner: true, names: [0, 1] },
  introspect: { check: true, runner: false, names: [1, 1] },
  compose: { check: true, runner: false, names: [2, Infinity] },
} as const;

function isCommand(value: string | undefined): value is keyof typeof accepts {
  return value !== undefined && Object.hasOwn(accepts, value);
}

function runnerOf(rest: readonly string[]) {
  const flag = rest.find((argument) => argument.startsWith(runnerFlag))?.slice(runnerFlag.length);
  const runner = runners.find((candidate) => candidate === flag);
  if (flag !== undefined && !runner) throw new Error(usage);
  return runner;
}

function parse(args: readonly string[]) {
  const [command, ...rest] = args;
  if (!isCommand(command)) throw new Error(usage);
  const rule = accepts[command];
  const runner = runnerOf(rest);
  const names = rest.filter((arg) => arg !== '--check' && !arg.startsWith(runnerFlag));
  const checks = rest.filter((arg) => arg === '--check').length;
  const [min, max] = rule.names;
  if (
    checks > (rule.check ? 1 : 0) ||
    (runner && !rule.runner) ||
    names.length < min ||
    names.length > max
  )
    throw new Error(usage);
  return { command, check: checks > 0, project: names[0], runner, files: names.slice(1) };
}

async function generate(options: Parameters<typeof generateProjects>[0], check: boolean) {
  if (!check) {
    const generated = await generateProjects(options);
    if (generated.length === 0) console.log('Nothing to generate: this config has no projects');
    for (const { project: name, files } of generated)
      console.log(
        files.includes(`.luqu/${name}/contract.ts`)
          ? `Generated .luqu/${name}/contract.ts`
          : `Generated .luqu/${name}/clients.json and clients.d.ts`,
      );
    return;
  }
  const checked = await checkProjects(options);
  if (checked.length === 0) console.log('Nothing to generate: this config has no projects');
  const stale = checked.flatMap(({ stale: files }) => files);
  if (stale.length)
    throw new Error(`Generated files are out of date: ${stale.join(', ')}. Run luqu generate.`);
  for (const { project: name } of checked) console.log(`Up to date: ${name}`);
}

export async function main(args: readonly string[], signal: AbortSignal): Promise<void> {
  const { command, check, project, runner, files } = parse(args);
  if (command === 'compose') return composeInfra({ name: project ?? '', files, check });
  if (command === 'introspect') return introspectProject({ signal, name: project ?? '', check });
  const options = {
    signal,
    ...(project === undefined ? {} : { project }),
    ...(runner === undefined ? {} : { runner }),
  };
  if (command === 'test') return testProjects(options);
  return generate(options, check);
}
