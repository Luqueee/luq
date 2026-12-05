import type { Ready } from '../providers';

/** How to start a local HTTP process and when it counts as ready. */
export interface ProcessConfig {
  /** Working directory. */
  readonly cwd: string;
  /** Executable and arguments; no shell is involved. */
  readonly command: readonly string[];
  readonly env?: Readonly<Record<string, string>>;
  /** Probe after the process prints `LUQU_READY <url>`; defaults to a 30 second timeout. */
  readonly ready: Exclude<Ready, { type: 'exec' }>;
}
