# Specification Delta

## ADDED Requirements

### Requirement: Wait for readiness with a probe

A container resource SHALL declare readiness as a probe: `tcp` (the published port accepts a connection), `exec` (a command run in the container exits successfully) or `http` (a request to a path answers as expected), each with an optional `timeoutMs` that defaults to 30 seconds. A resource SHALL NOT be handed to a test before its probe succeeds. This describes implemented behavior.

#### Scenario: Wait with an exec probe

- **WHEN** a resource declares an `exec` probe such as `pg_isready`
- **THEN** the environment retries the command until it succeeds or the deadline passes, and fails with a `timeout` error in the second case

#### Scenario: Default probe

- **WHEN** a container resource declares no readiness
- **THEN** it is ready when its published port accepts a TCP connection

### Requirement: Control image pulls

A container resource SHALL accept `pull: 'missing' | 'always' | 'never'`, defaulting to `missing`. `missing` pulls only an absent image, `always` pulls before every run and `never` fails when the image is absent. This describes implemented behavior.

#### Scenario: Never pull an absent image

- **WHEN** a resource declares `pull: 'never'` and the image is not present locally
- **THEN** starting fails naming the image, without a pull attempt

### Requirement: Describe the same services in Compose and in code

A service described in a Compose file and the same service described with `container()` SHALL yield the same image, published container ports and literal environment, and the same resource ownership. Ordering and waiting (`depends_on`, `healthcheck`, `command`) belong to Compose (`up --wait`) and are not compared. This describes implemented behavior (ADR 0013, point 8).

#### Scenario: Compare a Compose service with its code form

- **WHEN** a Compose file declares a service with an image, a published port and an environment variable, and a `container()` declares the same
- **THEN** both describe the same image, port and environment, and both resources are owned

#### Scenario: Share the host and port outputs

- **WHEN** a Compose service publishes a port and the code form does the same
- **THEN** both resources expose `host` and `port` (Compose also exposes `port<N>`, code also exposes `address`)
