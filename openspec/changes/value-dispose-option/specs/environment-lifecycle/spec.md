# Specification Delta

## MODIFIED Requirements

### Requirement: Scope values

The environment SHALL build values in their declared scope and dispose them at that scope's end, innermost first. A value SHALL NOT depend on a shorter-lived value. A value binding MAY declare `dispose(value)`, which cleans the value up instead of the value's own `[Symbol.asyncDispose]` or `[Symbol.dispose]`.

#### Scenario: Reuse a suite value

- **WHEN** multiple tests use a suite-scoped value
- **THEN** the value is not rebuilt for each test

#### Scenario: Reject invalid scope dependency

- **WHEN** a value declares a dependency with a shorter lifetime than its own
- **THEN** the environment rejects the declaration

#### Scenario: Clean a value up with dispose

- **WHEN** a value binding declares `dispose` and its scope closes, even after a failed test
- **THEN** `dispose` receives the value and runs once, and the value's own disposal method is not called

#### Scenario: Redefine a value in a child

- **WHEN** `with` redefines a value with a new factory
- **THEN** the original `dispose` is not applied to the new value
