# Plan

## Scope and decisions

ADR/spec §7.3 asks that data shared across tests be isolated explicitly ("schema/database per test"). Today `Luqu.value` with `{ scope: 'test' | 'suite', needs, dispose }` already lets a project build and drop anything per test, but each project would write its own `CREATE DATABASE`/`DROP DATABASE` code. This change adds that helper for PostgreSQL. It does not add resources with a `suite` or `test` scope.

Decisions to approve before implementing:

1. **Shape:** a plain function `isolatedDatabase(url, options?)` exported by `@luqu/containers`, used as the factory of a value. No change to `luqu` or `@luqu/runtime`, so no new core API. The alternative, a `Luqu` method such as `luqu.isolate('db', { scope })`, hides the scope choice but couples `luqu` to PostgreSQL.
2. **Isolation strategy:** a database per call, optionally from a template (`CREATE DATABASE "x" TEMPLATE "t"`). Schema-per-test and transaction rollback are left out: schemas need migrations per schema and a `search_path` convention, rollback does not isolate code that commits.
3. **Cleanup:** `DROP DATABASE ... WITH (FORCE)` (PostgreSQL 13 or later; the default image is `postgres:17`), after closing Luqu's own connection.
4. **Privileges and driver:** the connecting role needs `CREATEDB`; the default role of `postgres()` is a superuser. `pg` stays an optional peer loaded on first use.

Risks: `TEMPLATE` fails while anyone else is connected to the template, so the template must be migrated by the project and left idle (documented, and the error says so); a leaked database after a hard kill is removed with the session's container but not on a borrowed server; creating a database per test costs tens of milliseconds, which is why `scope: 'suite'` is the documented choice for large suites.

Out of scope: other databases, resources with a `suite` or `test` scope (option A of the exploration), schema-per-test, automatic migrations.

## Phase 1: isolatedDatabase for PostgreSQL

**Contracts:** `isolatedDatabase(url: string, options?: { readonly template?: string }): Promise<IsolatedDatabase>` where `IsolatedDatabase` is `{ readonly name: string; readonly url: string } & AsyncDisposable`; both exported from `@luqu/containers` (public API, needs approval and an API report).

**Tests:** unit tests with a fake `pg` client for the SQL issued, the unique names, the drop on failure and the missing-driver message; one Docker-backed test, run by hand like `example:containers`, against a real Postgres with and without a template.

- [ ] 1.1 Implement `isolatedDatabase` in `packages/containers/src/drivers/postgres/`, reusing the driver loader.
- [ ] 1.2 Unit tests and a Docker-backed test of two isolated databases.
- [ ] 1.3 Extend `examples/containers` or `examples/database` to show a test-scoped isolated database.
- [ ] 1.4 Update the API report (approval), `packages/containers/README.md` and ADR 0013.
- [ ] 1.5 Run `bun run verify:fast` and the container examples.
