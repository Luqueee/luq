# Public API: @luqu/discovery-ts

<!-- Changes require maintainer review. -->

## Exports

```text
export declare class ExpressSourceError extends Error {
    readonly code: string;
    readonly name = "ExpressSourceError";
    constructor(code: string, message: string, options?: ErrorOptions);
}

export declare const expressSourceImporter: {
    id: string;
    version: string;
    sourceFormat: string;
    requiredCapabilities: string[];
    load: (options: ExpressSourceOptions) => Promise<{
        contract: PortableHttpContract;
        diagnostics: never[];
    }>;
};

export declare const expressSourceAdapter: import("@luqu/discovery").SourceAdapter<PortableHttpContract>;

export interface ExpressSourceOptions {
    readonly root: string;
    readonly entry: string;
    readonly operation: {
        readonly id: string;
        readonly path: string;
        readonly method?: DiscoveryMethod;
    };
}

export interface ExpressSourceConfig extends ExpressSourceOptions {
    readonly kind: 'express';
}

export declare class FastifySourceError extends Error {
    readonly code: string;
    readonly name = "FastifySourceError";
    constructor(code: string, message: string, options?: ErrorOptions);
}

export declare const fastifySourceImporter: {
    id: string;
    version: string;
    sourceFormat: string;
    requiredCapabilities: string[];
    load: (options: FastifySourceOptions) => Promise<{
        contract: PortableHttpContract;
        diagnostics: never[];
    }>;
};

export declare const fastifySourceAdapter: import("@luqu/discovery").SourceAdapter<PortableHttpContract>;

export interface FastifySourceOptions {
    readonly root: string;
    readonly entry: string;
    readonly operations: readonly {
        readonly id: string;
        readonly path: string;
        readonly method?: DiscoveryMethod;
    }[];
}

export interface FastifySourceConfig extends FastifySourceOptions {
    readonly kind: 'fastify';
}
```
