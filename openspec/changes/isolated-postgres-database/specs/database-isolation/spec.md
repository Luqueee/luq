# Specification Delta

## Purpose

Describe isolating the data of a test, or of a test file, inside a PostgreSQL server that the whole session shares. This capability is proposed; none of it is implemented yet.

## ADDED Requirements

### Requirement: Create an isolated database from a shared server

`@luqu/containers` SHALL export `isolatedDatabase(url, options?)`, which creates a database with a unique generated name on the PostgreSQL server at `url` and resolves with its `name`, its `url` and an `[Symbol.asyncDispose]` that drops it. With `options.template` the database SHALL be created from that template. This describes a proposed change, not implemented behavior.

#### Scenario: Each test gets its own data

- **WHEN** two tests run against the same server and each uses a value built with `isolatedDatabase`
- **THEN** a row written by one test is not visible to the other, and each test's database is dropped when its scope closes

#### Scenario: Use it as a test-scoped value

- **WHEN** it is the factory of `luqu.value(name, factory, { scope: 'test', needs })`
- **THEN** each test, or each test file with `scope: 'suite'`, gets its own database

#### Scenario: Start from a migrated template

- **WHEN** `isolatedDatabase(url, { template: 'app' })` is called and `app` has the project's schema
- **THEN** the new database has the same tables and no connection to `app` is left open by Luqu

### Requirement: Drop only what was created

`isolatedDatabase` SHALL drop only the database it created, after closing its own connections, and SHALL do so even when the test failed. Names SHALL be unique across parallel workers and SHALL never be taken from caller input.

#### Scenario: A test fails

- **WHEN** a test fails after using an isolated database
- **THEN** the database is still dropped and the failure of the test is reported unchanged

#### Scenario: Parallel workers

- **WHEN** several workers create isolated databases at the same time
- **THEN** every database has a different name and none is dropped by another worker

### Requirement: Report a missing driver or privilege

`isolatedDatabase` SHALL load the optional `pg` driver on first use and SHALL fail with a message that names the missing driver, or the privilege or server condition that prevented creation, without including the connection URL or password.

#### Scenario: The driver is not installed

- **WHEN** `pg` is not installed
- **THEN** the call rejects telling the user to install `pg`

#### Scenario: The template is in use

- **WHEN** the template database has an open connection and the server refuses to copy it
- **THEN** the call rejects with a message that says the template must have no other connections
