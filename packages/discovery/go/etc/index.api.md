# Public API: @luqu/discovery-go

<!-- Changes require maintainer review. -->

## Exports

```text
export declare class FiberSourceError extends Error {
    readonly code: string;
    readonly name = "FiberSourceError";
    constructor(code: string, message: string, options?: ErrorOptions);
}

export declare const fiberSourceImporter: {
    id: string;
    version: string;
    sourceFormat: string;
    requiredCapabilities: string[];
    load: (options: FiberSourceOptions) => Promise<{
        contract: PortableHttpContract;
        diagnostics: never[];
    }>;
};

export declare const fiberSourceAdapter: import("@luqu/discovery").SourceAdapter<PortableHttpContract>;

export interface FiberSourceOptions {
    readonly root: string;
    readonly analyzer?: string;
    readonly operations: readonly {
        readonly id: string;
        readonly path: string;
        readonly method?: DiscoveryMethod;
    }[];
}

export interface FiberSourceConfig extends FiberSourceOptions {
    readonly kind: 'fiber';
}

export declare class GinSourceError extends Error {
    readonly code: string;
    readonly name = "GinSourceError";
    constructor(code: string, message: string, options?: ErrorOptions);
}

export declare const ginSourceImporter: {
    id: string;
    version: string;
    sourceFormat: string;
    requiredCapabilities: string[];
    load: (options: GinSourceOptions) => Promise<{
        contract: PortableHttpContract;
        diagnostics: never[];
    }>;
};

export declare const ginSourceAdapter: import("@luqu/discovery").SourceAdapter<PortableHttpContract>;

export interface GinSourceOptions {
    readonly root: string;
    readonly analyzer?: string;
    readonly operations: readonly {
        readonly id: string;
        readonly path: string;
        readonly method?: DiscoveryMethod;
    }[];
}

export interface GinSourceConfig extends GinSourceOptions {
    readonly kind: 'gin';
}

/** Resolve the installed platform helper, or use an explicit absolute executable path. */
export declare function resolveGoAnalyzer(analyzer?: string): string;
```
