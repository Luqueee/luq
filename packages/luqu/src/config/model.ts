import type { FiberSourceConfig, GinSourceConfig } from '@luqu/discovery-go';
import type { ExpressSourceConfig, FastifySourceConfig } from '@luqu/discovery-ts';

export interface LuquSources {
  readonly express: ExpressSourceConfig;
  readonly fastify: FastifySourceConfig;
  readonly fiber: FiberSourceConfig;
  readonly gin: GinSourceConfig;
}

export type ServiceSource = {
  readonly [K in keyof LuquSources]: { readonly kind: K } & LuquSources[K];
}[keyof LuquSources];
