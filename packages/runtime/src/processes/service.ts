import type { Ref, Resource } from '../resources';
import type { Ready } from '../providers';
import type { ServiceProcess } from './model';
import { processProvider } from './provider';

export interface ServiceOptions {
  /** Executable and arguments; no shell is involved. */
  readonly command: readonly string[];
  /** Working directory; defaults to the current one. */
  readonly cwd?: string;
  /** Environment of the process; values may be references to other resources. */
  readonly env?: Readonly<Record<string, string | Ref>>;
  /** Probe the announced URL; timeout defaults to 30 seconds. */
  readonly ready: Exclude<Ready, { type: 'exec' }>;
}

/**
 * A local HTTP process that Luqu starts for the session and stops afterwards.
 *
 * The process picks its own port and prints `LUQU_READY http://127.0.0.1:<port>` on stdout; Luqu
 * then runs the readiness probe and exposes the base URL as the `url` output.
 *
 * @param options - Command, working directory, environment and readiness.
 * @returns A resource with the output `url`. Put references in `env` to start after other resources.
 * @example
 * ```ts
 * service({
 *   command: ['go', 'run', '.'],
 *   cwd: './backend',
 *   env: { DATABASE_URL: ref(db, 'url') },
 *   ready: { type: 'http', path: '/health' },
 * });
 * ```
 */
export function service(options: ServiceOptions): Resource<{ url: string }, ServiceProcess> {
  const config: ServiceProcess = {
    cwd: options.cwd ?? process.cwd(),
    command: options.command,
    ready: options.ready,
  };
  return { kind: 'process', provider: processProvider, config, inputs: options.env ?? {} };
}
