# Plan

## Scope and decisions

Registers `Luqu.use(plugin)` (and the `plugins` option of `Luqu.with`), the last shipped behavior of the `luqu` object that `openspec/specs/` did not describe. It was left out of `register-implemented-contracts` until its contract was read.

- Source read: `Plugin` in `packages/runtime/src/resources/model.ts`, `withSource` in `packages/luqu/src/environment/state.ts`, `use` and `with` in `packages/luqu/src/environment/luqu.ts`.
- Describes implemented behavior only; no code, public API or boundary changes, so no approval beyond reviewing the spec.
- Coverage: replacing a capability through `with` is exercised by `packages/luqu/test/environment/luqu.test.ts`. The duplicate-registration error and the unchanged receiver are read from the source and are not asserted by an existing test; they are recorded here so a test can follow if wanted.

## Phase 1: Register the plugin contract

**Contracts:** no public changes; one delta for `environment-lifecycle`.

**Tests:** existing `packages/luqu/test/environment/luqu.test.ts`.

- [x] 1.1 Write the delta spec.
- [x] 1.2 Validate with `openspec validate register-use-plugin --strict` and `bun run check:specs`.
- [x] 1.3 Review the spec; archiving waits for that review.
