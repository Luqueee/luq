import { Schema } from 'effect';

const source = Schema.StructWithRest(Schema.Struct({ kind: Schema.String }), [
  Schema.Record(Schema.String, Schema.Unknown),
]);
const ready = Schema.Union([
  Schema.Struct({
    type: Schema.Literal('http'),
    path: Schema.String,
    status: Schema.optionalKey(Schema.Number),
    timeoutMs: Schema.optionalKey(Schema.Number),
  }),
  Schema.Struct({ type: Schema.Literal('tcp'), timeoutMs: Schema.optionalKey(Schema.Number) }),
]);
const process = Schema.Struct({
  cwd: Schema.String,
  command: Schema.Array(Schema.String),
  env: Schema.optionalKey(
    Schema.Record(
      Schema.String,
      Schema.Union([Schema.String, Schema.Struct({ service: Schema.String })]),
    ),
  ),
  ready,
});
const service = Schema.Struct({ source, process, openapi: Schema.optionalKey(Schema.String) });
const project = Schema.Struct({
  include: Schema.Array(Schema.String),
  services: Schema.Record(Schema.String, service),
});
const config = Schema.Struct({ projects: Schema.Record(Schema.String, project) });

export const decodeConfig = Schema.decodeUnknownSync(config, { onExcessProperty: 'error' });
export type DecodedProject = typeof project.Type;
