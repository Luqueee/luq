# Public API: @luqu/contracts

<!-- Changes require maintainer review. -->

## Exports

```text
export declare function assembleHttpContract(input: {
    readonly sources: readonly {
        readonly file: string;
        readonly sha256: string;
    }[];
    readonly operations: readonly DiscoveredOperation[];
}): PortableHttpContract;

export interface DiscoveredSchema {
    readonly file: string;
    readonly pointer: string;
    readonly schema: JsonValue;
}

export interface DiscoveredParameter extends DiscoveredSchema {
    readonly name: string;
    readonly in: 'path' | 'query' | 'header';
    readonly required: boolean;
    readonly style?: 'form';
    readonly explode?: true;
}

export interface DiscoveredOperation {
    readonly id: string;
    readonly method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    readonly path: string;
    readonly file: string;
    readonly pointer: string;
    readonly parameters: readonly DiscoveredParameter[];
    readonly body?: DiscoveredSchema;
    readonly responses: readonly (DiscoveredSchema & {
        readonly status: number;
    })[];
}

export declare class ContractAssemblyError extends Error {
    readonly operation: string | undefined;
    readonly name = "ContractAssemblyError";
    constructor(message: string, operation: string | undefined);
}

export interface HttpOperationRules {
    /**
     * ADR 0006 rules (default): response statuses 200 to 599 and no request body on DELETE.
     * `false` accepts what importers may emit: statuses 100 to 599 and DELETE bodies.
     */
    readonly strict?: boolean;
}

/** Check the invariants every portable HTTP operation must hold, whoever produced it. */
export declare function validateHttpOperations(operations: readonly PortableHttpOperation[], { strict }?: HttpOperationRules): void;

export type GetOperation<TParams extends StandardSchemaV1 | undefined = undefined, TResponse extends StandardSchemaV1 = StandardSchemaV1> = {
    readonly method: 'GET';
    readonly path: string;
    readonly response: TResponse;
    readonly responses?: Readonly<Record<number, StandardSchemaV1 | undefined>>;
} & (TParams extends StandardSchemaV1 ? {
    readonly params: TParams;
} : {
    readonly params?: never;
});

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface HttpInput {
    readonly path?: StandardSchemaV1;
    readonly query?: StandardSchemaV1;
    readonly headers?: StandardSchemaV1;
    readonly body?: StandardSchemaV1;
}

export type HttpOperation = {
    readonly method: HttpMethod;
    readonly path: string;
} & ({
    readonly response: StandardSchemaV1;
    readonly responses?: Readonly<Record<number, StandardSchemaV1 | undefined>>;
} | {
    readonly response?: StandardSchemaV1 | undefined;
    readonly responses: Readonly<Record<number, StandardSchemaV1 | undefined>>;
}) & ({
    readonly params?: StandardSchemaV1;
    readonly input?: never;
} | {
    readonly input: HttpInput;
    readonly params?: never;
});

export type HttpContract = Readonly<Record<string, HttpOperation>>;

export declare function defineHttpContract<const TContract extends HttpContract>(contract: TContract): TContract;

export interface PortableHttpParameter {
    readonly name: string;
    readonly in: 'path' | 'query' | 'header';
    readonly required: boolean;
    readonly schema: string;
    readonly style?: 'form';
    readonly explode?: true;
}

export interface PortableHttpResponse {
    readonly status: number;
    readonly schema?: string;
}

export interface PortableHttpOperation {
    readonly id: string;
    readonly method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    readonly path: string;
    readonly parameters: readonly PortableHttpParameter[];
    readonly responses: readonly PortableHttpResponse[];
    readonly requestBody?: {
        readonly required: boolean;
        readonly schema: string;
    };
    readonly source: string;
    readonly pointer: string;
}

export interface PortableHttpContract extends PortableContract<'http'> {
    readonly version: 1;
    readonly schemas: readonly PortableSchema[];
    readonly operations: readonly PortableHttpOperation[];
}

export type JsonValue = null | boolean | number | string | readonly JsonValue[] | {
    readonly [key: string]: JsonValue;
};

export interface PortableSchema {
    readonly id: string;
    readonly source: string;
    readonly pointer: string;
    readonly schema: JsonValue;
}

export interface PortableSource {
    readonly id: string;
    readonly sha256: string;
}

export interface PortableContract<TProtocol extends string = string> {
    readonly version: number;
    readonly protocol: TProtocol;
    readonly sources: readonly PortableSource[];
}
```
