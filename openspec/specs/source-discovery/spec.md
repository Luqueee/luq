## Purpose

Describe static discovery of supported framework operations and the source adapter interface. Evidence: `packages/discovery/core/README.md`, `packages/discovery/ts/README.md`, `packages/discovery/go/README.md`, `packages/luqu/README.md` and `tests/projects/methods/`.

## Requirements

### Requirement: Discover contracts without starting the application

Source adapters SHALL analyze supported framework source into portable HTTP contracts without starting the application or generating clients, and SHALL report unsupported or unproven constructs rather than inventing schemas.

#### Scenario: Analyze an Express route

- **WHEN** a selected supported Express route has statically provable request and response schemas
- **THEN** discovery returns its portable contract without importing or executing the application

#### Scenario: Encounter an unproven schema

- **WHEN** discovery cannot establish a required request or response schema
- **THEN** discovery reports an import error rather than emitting a permissive schema

### Requirement: Select supported framework operations

The built-in discovery adapters SHALL support the documented static subsets of Express, Fastify, Fiber and Gin, with selected operation methods defaulting to POST where omitted.

#### Scenario: Discover Fastify schema declarations

- **WHEN** a selected supported Fastify route declares a numeric 2xx response schema
- **THEN** discovery reads its declared JSON schemas without executing the handler

#### Scenario: Reject unsupported Fastify behavior

- **WHEN** a selected route depends on unsupported hooks, shared schemas, third-party plugins or dynamic routes
- **THEN** discovery rejects it instead of inferring their behavior

#### Scenario: Analyze Go source

- **WHEN** a Fiber or Gin source cache miss is analyzed
- **THEN** discovery requires a Go 1.25 toolchain even if a prebuilt helper is used

### Requirement: Register external source adapters

The exported `luqu` object SHALL permit third-party source adapters in an attached `adapters` array to validate options, discover contracts and fingerprint inputs, without overriding built-in source kinds.

#### Scenario: Disable unsafe caching

- **WHEN** a source adapter cannot safely fingerprint its inputs
- **THEN** it can return `undefined` to avoid caching that analysis

### Requirement: Bound static discovery to provable source

Discovery SHALL select explicit operation IDs, methods and paths and report unsupported or unproven constructs instead of treating guesses as contracts. Express SHALL reject request body reads on GET and DELETE; Fastify SHALL require a declared numeric 2xx response schema. Source analysis SHALL NOT require starting the application, but configuration and third-party adapters are trusted executable code, not a sandbox.

#### Scenario: Infer an Express query

- **WHEN** a selected route uses supported constant query field bindings with early string or string-array guards
- **THEN** discovery can infer those parameters; dynamic keys, spreads and unproven values are rejected

#### Scenario: Use a Go analyzer

- **WHEN** a selected Fiber or Gin route uses the supported static subset
- **THEN** the helper analyzes the source into the portable HTTP model; a cache miss requires Go 1.25

Evidence: [ADR 0007](../../../docs/decisions/0007-fastify-source-adapter.md), [ADR 0008](../../../docs/decisions/0008-shared-discovery-core.md), [ADR 0009](../../../docs/decisions/0009-go-source-architecture.md), [TypeScript adapter documentation](../../../packages/discovery/ts/README.md), [Go adapter documentation](../../../packages/discovery/go/README.md). Static analysis is limited to the supported subsets and does not establish application behavior beyond them.
