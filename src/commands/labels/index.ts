import { Command } from "commander";
import { resolveGlobals } from "../../cli/globals.js";
import { createClient } from "../../infrastructure/api/client.js";
import { listLabels } from "./list.js";

export function buildLabelsCommand(program: Command): Command {
  const labels = new Command("labels").description("Label operations");

  labels
    .command("list")
    .description("List all labels, optionally scoped to a team")
    .option("--team <team>", "Filter by team name or key")
    .addHelpText(
      "after",
      `
Examples:
  $ linear labels list
  $ linear labels list --team Engineering --pretty`,
    )
    .action(async (opts: { team?: string }) => {
      const globals = resolveGlobals(program);
      const client = createClient();
      await listLabels(client, opts, globals);
    });

  labels.addHelpText(
    "after",
    `
Examples:
  $ linear labels list --team Engineering --pretty`,
  );

  return labels;
}
