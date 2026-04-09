import type { DryRunEnvelope } from "../../contracts/command-results.js";

export function emitDryRun(
  operation: string,
  target: Record<string, unknown>,
  input: Record<string, unknown>,
  opts: { pretty?: boolean },
): void {
  const envelope: DryRunEnvelope = {
    ok: true,
    dryRun: true,
    data: { operation, target, input },
  };
  const output =
    opts.pretty === true
      ? JSON.stringify(envelope, null, 2)
      : JSON.stringify(envelope);
  process.stdout.write(`${output}\n`);
}
