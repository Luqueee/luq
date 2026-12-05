# Public API: @luqu/compose

<!-- Changes require maintainer review. -->

## dist/importer/compose.d.ts

````text
import type { Importer } from '@luqu/runtime';
import type { ComposeInput, SourceOptions } from '../source/index.js';
import type { Topology } from '../topology/index.js';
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
export interface ComposeOptions extends SourceOptions {
}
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
export declare function compose<S extends Services = Services>(files: ComposeInput | readonly ComposeInput[], options?: ComposeOptions): ComposeImporter<S>;
````

## dist/importer/index.d.ts

```text
export { compose } from './compose.js';
export type { ComposeImporter, ComposeOptions, Services } from './compose.js';
```

## dist/index.d.ts

```text
export { compose } from './importer/index.js';
export type { ComposeImporter, ComposeOptions, Services } from './importer/index.js';
export type { ComposeInput } from './source/index.js';
export { ComposeError } from './topology/index.js';
export type { ComposeDiagnostic } from './topology/index.js';
export { renderInfra } from './infra/index.js';
```

## dist/infra/index.d.ts

```text
export { renderInfra } from './render.js';
```

## dist/infra/render.d.ts

````text
import type { Topology } from '../topology/index.js';
/**
 * Renders the value-free TypeScript interface for the stack's outputs.
 * @param topology - Validated Compose topology.
 * @returns Deterministic generated TypeScript text.
 * @example
 * ```ts
 * writeFileSync('.luqu/stack/infra.ts', renderInfra(compose('./compose.yaml').topology));
 * ```
 */
export declare function renderInfra(topology: Topology): string;
````

## dist/source/index.d.ts

```text
export { readTopology } from './read.js';
export type { ComposeInput, SourceOptions } from './read.js';
```

## dist/source/read.d.ts

```text
import type { Topology } from '../topology/index.js';
/** A Compose path or an inline fragment. */
export type ComposeInput = string | {
    readonly services?: Record<string, unknown>;
    readonly [k: `x-${string}`]: unknown;
};
/** Source resolution and interpolation settings. */
export interface SourceOptions {
    /** Directory for relative input paths. */
    readonly cwd?: string;
    /** Explicit variables, taking precedence over the project .env file. */
    readonly env?: Readonly<Record<string, string>>;
}
/**
 * Reads and validates Compose files synchronously without starting infrastructure.
 * @param inputs - Paths and inline Compose fragments in merge order.
 * @param options - Source resolution and interpolation options.
 * @returns The merged topology.
 * @throws ComposeError when reading, interpolation or validation fails.
 */
export declare function readTopology(inputs: readonly ComposeInput[], options?: SourceOptions): Topology;
```

## dist/topology/errors.d.ts

```text
import type { ComposeDiagnostic } from './model.js';
/** A collection of problems in Compose inputs. */
export declare class ComposeError extends Error {
    /** Problems found while reading or validating the inputs. */
    readonly diagnostics: readonly ComposeDiagnostic[];
    /**
     * Creates an error for all discovered problems.
     * @param diagnostics - The problems to report.
     */
    constructor(diagnostics: readonly ComposeDiagnostic[]);
}
```

## dist/topology/index.d.ts

```text
export { ComposeError } from './errors.js';
export { validateTopology } from './validate.js';
export type { ComposeDiagnostic, ComposeFile, ServiceHints, ServiceTopology, Topology, } from './model.js';
```

## dist/topology/model.d.ts

```text
/** One Compose file in memory: where it came from and its text. Inline fragments have no path. */
export interface ComposeFile {
    readonly name: string;
    readonly text: string;
}
/** `x-luqu` hints a service carries because Compose cannot say them. */
export interface ServiceHints {
    /** Where the schema of a database service comes from (reserved; read by `luqu introspect`). */
    readonly schema?: string;
    /** Where the HTTP contract of a service is discovered (reserved). */
    readonly source?: string;
}
/** One service of the supported Compose subset, after files are merged and variables resolved. */
export interface ServiceTopology {
    readonly name: string;
    readonly image: string;
    /** Container ports to publish on the host, in declaration order; the host side is always random. */
    readonly ports: readonly number[];
    readonly environment: Readonly<Record<string, string>>;
    /** Names of the services this one waits for. */
    readonly dependsOn: readonly string[];
    /** Whether the service declares a healthcheck (`up --wait` then waits for it to be healthy). */
    readonly healthcheck: boolean;
    readonly hints: ServiceHints;
}
/** What static analysis produces: nothing was started to build it. */
export interface Topology {
    /** The merged sources exactly as handed to `docker compose` (one file per input, in order). */
    readonly files: readonly ComposeFile[];
    /** Variables that interpolation resolved, handed to `docker compose` unchanged. */
    readonly env: Readonly<Record<string, string>>;
    readonly services: Readonly<Record<string, ServiceTopology>>;
}
/** A named, located problem in the Compose input; it is never ignored. */
export interface ComposeDiagnostic {
    readonly service?: string;
    /** The Compose key that is not supported or is wrong, such as `build` or `network_mode`. */
    readonly key?: string;
    readonly message: string;
}
```

## dist/topology/validate.d.ts

```text
import type { ComposeFile, Topology } from './model.js';
/**
 * Validates a merged Compose document and builds its static topology.
 * @param files - Original input files.
 * @param merged - Merged and interpolated document.
 * @param env - Explicit interpolation environment.
 * @returns The validated topology.
 * @throws ComposeError when any input is unsupported or invalid.
 */
export declare function validateTopology(files: readonly ComposeFile[], merged: unknown, env: Record<string, string>): Topology;
```
