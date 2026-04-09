import type { Command } from "commander";

export type GlobalOptions = {
  pretty: boolean;
  dryRun: boolean;
  debug: boolean;
};

export function resolveGlobals(program: Command): GlobalOptions {
  const opts = program.opts<Record<string, unknown>>();
  return {
    pretty: opts.pretty === true,
    dryRun: opts.dryRun === true,
    debug: opts.debug === true,
  };
}
