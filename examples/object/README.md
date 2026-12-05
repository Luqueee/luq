# object

The smallest project built with the `luqu` object.

- `luqu.config.ts` declares what the tests need: a borrowed database (`external`), a service that reads its URL (`ref`), a directory created for each test (`scope: 'test'`) and a run id built once and shared by every test (`scope: 'session'`).
- `session.test.ts` shows the difference: two tests see the same `run` and different `scratch` directories.
- `users.test.ts` binds Vitest with `lq.test(vitest)` and asks for what it needs with `needs`; the callback receives exactly those bindings, typed.
- The service is `../servers/echo.ts`.

```sh
bun run example:object   # at the repository root
```
