# Public API: @luqu/compiler

<!-- Changes require maintainer review. -->

## Exports

```text
export { checkGenerated } from '@luqu/codegen';

export { generateClient } from '@luqu/codegen';

export type { GeneratedArtifacts } from '@luqu/codegen';

export { writeGenerated } from '@luqu/codegen';

export interface OpenApiImportOptions {
    readonly roots: readonly string[];
}

export declare function importOpenApi(path: string, options: OpenApiImportOptions): Promise<PortableHttpContract>;
```
