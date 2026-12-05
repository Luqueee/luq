# Specification Delta

## ADDED Requirements

### Requirement: Register platform capabilities with plugins

`Luqu.use(plugin)` SHALL register a platform capability, such as where containers run, under the name the plugin declares in its `capability` field, and SHALL return a new `Luqu` while leaving the receiver unchanged. Registering a capability that is already registered in the same scope SHALL fail with a `LuquError` whose code is `capability_registered`. `Luqu.with(overrides, { plugins })` SHALL let the child it returns replace a capability. This describes implemented behavior (ADR 0012).

#### Scenario: Register a container platform

- **WHEN** a project calls `luqu.use(docker())`
- **THEN** the returned environment runs its container resources on that platform and the original `luqu` object has no such capability

#### Scenario: Register the same capability twice

- **WHEN** a second plugin with the same `capability` is registered in the same scope
- **THEN** `use` throws a `LuquError` with code `capability_registered`

#### Scenario: Replace the platform in a child

- **WHEN** a child is made with `with({}, { plugins: [other] })`
- **THEN** the child runs its container resources on `other` and the parent keeps its own platform
