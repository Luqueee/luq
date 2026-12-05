## Purpose

Describe composition, selection and lifecycle of declared resources and scoped values. Evidence: `packages/luqu/test/environment/luqu.test.ts`, `packages/luqu/test/environment/scopes.test.ts`, `packages/runtime/test/execution/session.test.ts` and `examples/README.md`.

## Requirements

### Requirement: Compose and select bindings

A Luqu environment SHALL support named bindings, symbolic output references and selection of requested bindings together with their dependencies.

#### Scenario: Start a dependent binding

- **WHEN** a caller starts a binding that references another resource
- **THEN** the environment acquires the referenced resource and resolves its output before acquiring the dependent

#### Scenario: Request an unknown binding

- **WHEN** a caller requests an unknown binding
- **THEN** the environment rejects the request before acquiring resources

#### Scenario: Plan an invalid dependency graph

- **WHEN** references form a cycle or name an unknown resource or output
- **THEN** planning reports the invalid reference or cycle before acquisition

### Requirement: Release resources on completion and failure

A session SHALL release acquired resources in dependency-safe reverse order and preserve cleanup failures. An acquisition or readiness failure SHALL trigger cleanup of resources already acquired.

#### Scenario: A later resource fails

- **WHEN** a resource fails after its dependencies were acquired
- **THEN** the session releases the acquired resources rather than leaking them

### Requirement: Scope values

The environment SHALL build values in their declared scope and dispose them at that scope's end, innermost first. A value SHALL NOT depend on a shorter-lived value.

#### Scenario: Reuse a suite value

- **WHEN** multiple tests use a suite-scoped value
- **THEN** the value is not rebuilt for each test

#### Scenario: Reject invalid scope dependency

- **WHEN** a value declares a dependency with a shorter lifetime than its own
- **THEN** the environment rejects the declaration

### Requirement: Integrate test runners

The environment SHALL support runner integrations for Vitest and node:test, with session outputs passed from `luqu test` to test processes.

#### Scenario: Run an example directly with Vitest

- **WHEN** an example intended for `luqu test` is run with plain Vitest
- **THEN** it fails because the managed session outputs are unavailable

### Requirement: Respect ownership and cancellation during release

The session SHALL register an owned lease for release as soon as acquisition returns, before waiting for readiness. Borrowed provider leases SHALL NOT be released by the session. Release SHALL use a separate cleanup deadline signal rather than the aborted session signal; failures during release SHALL remain visible alongside the original failure.

#### Scenario: Cancellation after acquisition

- **WHEN** the session is cancelled after an owned resource has been acquired
- **THEN** the session enters cleanup and passes release a separate deadline signal

#### Scenario: Release also fails

- **WHEN** work fails and an acquired resource also fails to release
- **THEN** the reported result retains both the original failure and cleanup failure

#### Scenario: A borrowed resource is selected

- **WHEN** a session ends after using a borrowed provider
- **THEN** the session does not call its lease release

### Requirement: Bound concurrent resource acquisition

The runtime SHALL plan dependencies before acquisition and acquire independent resources within a level concurrently, subject to a positive concurrency limit. A lease reporting failure while work is running SHALL fail the session and initiate cleanup.

#### Scenario: Invalid concurrency

- **WHEN** the configured concurrency is not a positive integer
- **THEN** the runtime rejects it before acquiring resources

Evidence: [ADR 0010](../../../docs/decisions/0010-resource-runtime.md) (proposed), [ADR 0012](../../../docs/decisions/0012-luqu-object.md), [session implementation](../../../packages/runtime/src/execution/session.ts), [session tests](../../../packages/runtime/test/execution/session.test.ts). Provider causes are preserved verbatim: providers must avoid putting secrets in them. In-process cleanup does not establish recovery after process or host failure.
