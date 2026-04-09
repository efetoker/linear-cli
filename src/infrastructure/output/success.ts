import type { SuccessEnvelope } from "../../contracts/command-results.js";

export function emitSuccess<T>(
  data: T,
  command: string,
  opts: { pretty?: boolean },
): void {
  const envelope: SuccessEnvelope<T> = { ok: true, data, meta: { command } };
  const output =
    opts.pretty === true
      ? JSON.stringify(envelope, null, 2)
      : JSON.stringify(envelope);
  process.stdout.write(`${output}\n`);
}
