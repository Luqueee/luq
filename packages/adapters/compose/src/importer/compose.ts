import type { Importer } from '@luqu/runtime';
import { readTopology } from '../source';
import type { ComposeInput, SourceOptions } from '../source';
import { composeStack } from '../stack';
import type { Topology } from '../topology';

/** Named string outputs for each service. */
export type Services = Readonly<Record<string, Readonly<Record<string, string>>>>;

/** A statically analyzed Compose stack.
 * @typeParam S - The services and their declared output names.
 */
export interface ComposeImporter<S extends Services = Services> extends Importer<S> {
  readonly kind: 'luqu.compose';
  readonly topology: Topology;
}

/** Options for loading Compose sources. */
export interface ComposeOptions extends SourceOptions {}

/** Reads Compose sources and describes their services without starting them.
 * @typeParam S - The generated service output types.
 * @param files - Compose file paths or inline fragments, in merge order.
 * @param options - Working directory and interpolation variables.
 * @returns A Compose importer containing the topology and service resources.
 * @throws ComposeError when a source is invalid or unsupported.
 * @remarks Published host ports are always randomly assigned, even when the source pins one.
 * @example
 * ```ts
 * export default luqu.use(compose<Infra>('./compose.yaml')).bind('api', ({ db }) => service({ ... }));
 * ```
 */
export function compose<S extends Services = Services>(
  files: ComposeInput | readonly ComposeInput[],
  options?: ComposeOptions,
): ComposeImporter<S>;
export function compose(
  files: ComposeInput | readonly ComposeInput[],
  options?: ComposeOptions,
): ComposeImporter {
  const topology = readTopology(Array.isArray(files) ? files : [files], options);
  return { kind: 'luqu.compose', topology, resources: composeStack(topology) };
}
