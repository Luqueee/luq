# @luqu/compose

Use a Docker Compose file as the infrastructure of a Luqu environment (ADR 0013).

```ts
import { compose } from '@luqu/compose';
import type { Infra } from './.luqu/stack/infra';

export default luqu.use(compose<Infra>('./compose.yaml')).bind('api', ({ db }) => /* … */);
```

- **Static analysis never starts anything.** The files are parsed, merged (several files and inline fragments, `!override`, `!reset`) and interpolated (only the importer's `env` and the project `.env`). Anything outside the supported subset (`image`, `ports`, `environment`, `depends_on`, `healthcheck`, `command`, `labels`, `x-luqu`) is a diagnostic naming the service and the key.
- **Execution is the real `docker compose`**, project `luqu-<session>`, `up --wait`, `down -v` on release. Host ports are always random, so parallel sessions never collide; a pinned host port in the file is replaced.
- **Outputs** of each service: `host` and, when it publishes ports, `port` (the first) and `port<container>`.
- **Types** come from `renderInfra`, written by `luqu compose <name>` to `.luqu/<name>/infra.ts`.
