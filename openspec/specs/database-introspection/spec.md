## Purpose

Describe implemented database schema introspection and its generated schema artifacts. Evidence: `packages/luqu/test/environment/introspect/introspect.test.ts`, `packages/containers/test/drivers/postgres/introspect.test.ts` and `packages/luqu/test/environment/clients/database.test.ts`.

## Requirements

### Requirement: Introspect a bound schema source

Luqu SHALL read a bound resource that provides a schema source and reject a resource that does not provide one. An owned resource SHALL remain acquired until schema reading finishes and then be released.

#### Scenario: Introspect an owned database

- **WHEN** introspection reads the schema of an owned bound database
- **THEN** the database remains available during the read and is released afterwards

### Requirement: Render and check database schemas

Introspection SHALL render the same typed schema text for the same database schema and support a non-mutating check for missing or stale generated schema files.

#### Scenario: Detect schema drift

- **WHEN** the current database schema differs from the generated schema file and check mode is selected
- **THEN** introspection reports the file as stale without replacing it

#### Scenario: Missing output in check mode

- **WHEN** the generated schema file does not exist and check mode is selected
- **THEN** introspection reports it as stale without creating it

### Requirement: Bind schema-aware database clients

A resource that supplies a database client SHALL expose a schema-aware client when bound with a schema. The client SHALL close before its owned resource is released.

#### Scenario: Release a bound client

- **WHEN** a schema-aware database binding is released
- **THEN** its client closes before the resource is released

#### Scenario: Bind a resource without a client

- **WHEN** a caller starts a schema-bound resource that offers no database client
- **THEN** the environment reports that the resource offers no database client

### Requirement: Run configured migrations before introspection

When configured, introspection SHALL run the migration with the database URL in `DATABASE_URL` before reading the schema, and SHALL fail if the migration fails.

#### Scenario: Migration fails

- **WHEN** the configured migration command fails
- **THEN** introspection fails instead of reporting a successful schema read

### Requirement: Limit database introspection and query behavior

PostgreSQL introspection SHALL read catalog schema information including columns, nullability and ordered primary keys, and close its connection after success, failure or cancellation. Schema-aware read helpers SHALL expose supported `get`, `find` and `count` operations rather than claiming arbitrary ORM or write support.

#### Scenario: Read a PostgreSQL schema

- **WHEN** the schema reader reads a supported PostgreSQL catalog
- **THEN** it returns tables with typed columns, nullability and primary keys in their catalog order

#### Scenario: Cancel a schema read

- **WHEN** introspection is cancelled while the PostgreSQL connection is opening
- **THEN** the reader closes its client and reports cancellation

### Requirement: Keep introspection explicit

Schema reading SHALL be a separate operation from static contract generation. A configured migration SHALL run as a program and argument array with `DATABASE_URL` in its environment before schema reading; check mode compares the rendered file but does not suppress acquisition or the configured migration.

#### Scenario: Check with a configured migration

- **WHEN** introspection runs in check mode with a migration configured
- **THEN** it still runs the migration before reading the schema, but does not write the generated schema file

Evidence: [ADR 0013](../../../docs/decisions/0013-infrastructure-importers-and-database-types.md), [introspection runner](../../../packages/luqu/src/environment/introspect/run.ts), [PostgreSQL reader tests](../../../packages/containers/test/drivers/postgres/introspect.test.ts), [database client tests](../../../packages/luqu/test/environment/clients/database.test.ts). Unlike the contract artifact manager, this schema writer does not establish manifest ownership or symlink protection; migration is a real mutation even in check mode.
