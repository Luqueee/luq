import { Effect } from 'effect';
import { httpReady, tcpOpen, waitUntil } from '../providers';
import type { OwnedChild } from './child';
import type { ServiceProcess } from './model';

function baseUrl(marker: string): string {
  if (!/^http:\/\/127\.0\.0\.1:[0-9]+\/?$/.test(marker))
    throw new Error(`Invalid LUQU_READY URL: ${marker}`);
  const url = new URL(marker);
  if (!url.port || Number(url.port) === 0) throw new Error(`Invalid LUQU_READY port: ${marker}`);
  return url.origin;
}

export function waitForReady(child: OwnedChild, service: ServiceProcess, name: string) {
  const timeoutMs = service.ready.timeoutMs ?? 30_000;
  const deadline = Date.now() + timeoutMs;
  const stopped = Effect.promise(() => child.stopped).pipe(
    Effect.flatMap((error) => Effect.fail(error)),
  );
  return Effect.gen(function* () {
    const marker = yield* Effect.promise(() => child.marker).pipe(
      Effect.timeoutOrElse({
        duration: timeoutMs,
        orElse: () =>
          Effect.fail(
            new Error(
              `"${name}" was not ready within ${timeoutMs} ms (${service.ready.type}: no ready marker)`,
            ),
          ),
      }),
    );
    const base = yield* Effect.try({ try: () => baseUrl(marker), catch: (error) => error });
    const probe = service.ready;
    yield* waitUntil(
      async (signal) => {
        if (probe.type === 'http') return httpReady(base, probe, signal);
        const url = new URL(base);
        const result = await tcpOpen(url.hostname, Number(url.port), signal);
        return result === true ? true : `tcp ${result}`;
      },
      {
        what: `"${name}"`,
        timeoutMs: Math.max(0, deadline - Date.now()),
        displayTimeoutMs: timeoutMs,
        probe: probe.type,
        intervalMs: 50,
      },
    );
    return base;
  }).pipe(Effect.raceFirst(stopped));
}
