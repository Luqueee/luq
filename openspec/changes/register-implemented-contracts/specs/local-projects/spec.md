# Specification Delta

## MODIFIED Requirements

### Requirement: CLI command selection

The CLI SHALL accept `generate`, `test`, `introspect` and `compose` with their supported arguments and reject invalid command forms with usage guidance.

#### Scenario: Reject an unsupported option

- **WHEN** a command receives an unsupported runner, a misplaced `--check` or an invalid number of names
- **THEN** it fails with usage guidance rather than silently selecting another command

#### Scenario: Select a binding or runner

- **WHEN** the caller runs `luqu generate [name]` or `luqu generate --check [name]`
- **THEN** the optional name selects a source binding; `luqu test` accepts no project name and may select `--runner=vitest` or `--runner=node:test`

#### Scenario: Select the test files

- **WHEN** the caller runs `luqu test [--runner=...] <file>...`, or calls `testProjects` with `files`
- **THEN** only those files or name filters run (Vitest filters, or `node --test` arguments), and without files every test file runs
