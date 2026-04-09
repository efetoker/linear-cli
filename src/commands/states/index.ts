import { Command } from "commander";
import { resolveGlobals } from "../../cli/globals.js";
import { createClient } from "../../infrastructure/api/client.js";
import { listStates } from "./list.js";

export function buildStatesCommand(program: Command): Command {
  const states = new Command("states").description("Workflow state operations");

  states
    .command("list")
    .description("List all workflow states, optionally scoped to a team")
    .option("--team <team>", "Filter by team name or key")
    .addHelpText(
      "after",
      `
Examples:
  $ linear states list
  $ linear states list --team Engineering --pretty`,
    )
    .action(async (opts: { team?: string }) => {
      const globals = resolveGlobals(program);
      const client = createClient();
      await listStates(client, opts, globals);
    });

  states.addHelpText(
    "after",
    `
Examples:
  $ linear states list --team Engineering --pretty`,
  );

  return states;
}
