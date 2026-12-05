## Purpose

Describe the implemented container engines, resource definitions and Compose integration. Evidence: `packages/containers/README.md`, `packages/adapters/compose/README.md`, `packages/containers/test/` and `packages/adapters/compose/test/`.

## Requirements

### Requirement: Choose a container engine

Container resources SHALL run through a container runtime port with Docker CLI, Docker Engine API and Testcontainers implementations. Optional engine peers SHALL be loaded when needed rather than on package import.

#### Scenario: Select Docker API

- **WHEN** a project selects `docker({ via: 'api' })`
- **THEN** operations use the Docker Engine API and load the optional `dockerode` peer on first use

### Requirement: Define container resources

The container package SHALL provide Postgres and Redis resource definitions with technology-specific defaults and common overrides. An unspecified host port SHALL be chosen freely; an explicitly pinned host port may collide across sessions.

#### Scenario: Override a resource default

- **WHEN** a caller supplies an image, port, environment or readiness override
- **THEN** the resource uses that supplied option instead of its corresponding default

### Requirement: Analyze Compose statically

Compose import SHALL parse and merge supported files and inline fragments, including `!override` and `!reset`, and interpolate using the importer's environment and the project `.env` without starting services.

#### Scenario: Encounter an unsupported Compose key

- **WHEN** a service uses a key outside the supported Compose subset
- **THEN** analysis reports a diagnostic identifying the service and key

### Requirement: Execute and type Compose infrastructure

Compose execution SHALL use real `docker compose` with a session-specific project, `up --wait` and `down -v` on release. Published host ports SHALL be random even when the file pins one.

#### Scenario: Generate Compose types

- **WHEN** `luqu compose <name>` renders an infrastructure definition
- **THEN** it writes `.luqu/<name>/infra.ts` with service outputs, including host and published port outputs where applicable

#### Scenario: Release a Compose session

- **WHEN** the session releases its Compose stack
- **THEN** Luqu invokes `docker compose down -v` for that session's project

### Requirement: Bound Compose analysis and interpolation

Static analysis SHALL read `.env` beside the first input file, or from the working directory when no file is supplied, with explicitly supplied variables taking precedence. It SHALL interpolate each input before merging and report unresolved supported variable expressions. The supported interpolation forms are `${NAME}`, `${NAME:-default}`, `${NAME:?message}` and `$$`; this is not a claim of full Compose interpolation compatibility.

#### Scenario: Resolve an explicit override

- **WHEN** both the project `.env` and importer options define the same variable
- **THEN** static interpolation uses the importer option

#### Scenario: Reject unsafe or unsupported topology

- **WHEN** a service uses an unsupported key such as `privileged`, `network_mode` or host volumes, or lacks a nonempty image
- **THEN** analysis reports a diagnostic rather than accepting that service

#### Scenario: Validate published ports and hints

- **WHEN** ports are declared
- **THEN** analysis accepts valid TCP container ports and exposes the first as `port` and each as `port<container>`; `x-luqu` accepts string `schema` and `source` hints

### Requirement: Isolate Compose stack lifetimes

Compose service bindings in one session SHALL share a stack, and release SHALL stop it when the last shared service lease is released. The generated Compose type file SHALL describe the analyzed service names and outputs; check mode SHALL report drift without rewriting that file.

#### Scenario: Multiple bindings share a stack

- **WHEN** two Compose services are acquired in the same session and one is released
- **THEN** the stack remains until the final lease is released

#### Scenario: A Compose command fails

- **WHEN** a Docker Compose command exits unsuccessfully
- **THEN** its diagnostic retains bounded stderr with configured environment values redacted

The generated override labels services with `luqu.session`, but the stack cleanup invokes `down` by session project without independently verifying the label; label-verified cleanup is not established by this implementation.

Evidence: [ADR 0011](../../../docs/decisions/0011-container-adapters.md), [ADR 0013](../../../docs/decisions/0013-infrastructure-importers-and-database-types.md), [Compose reader](../../../packages/adapters/compose/src/source/read.ts), [topology validation](../../../packages/adapters/compose/src/topology/validate.ts), [stack lifetime](../../../packages/adapters/compose/src/stack/lifetime.ts) and [tests](../../../packages/adapters/compose/test/). Static merge covers a documented subset and may diverge from Docker Compose outside it. Docker access is privileged; static validation is not a sandbox.
