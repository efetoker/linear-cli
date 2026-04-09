import { Command } from "commander";
import { resolveGlobals } from "../../cli/globals.js";
import { ErrorCode } from "../../contracts/error-codes.js";
import { createClient } from "../../infrastructure/api/client.js";
import { emitError } from "../../infrastructure/output/error.js";
import { getTeam } from "./get.js";
import { listTeams } from "./list.js";

export function buildTeamsCommand(program: Command): Command {
  const teams = new Command("teams").description("Team operations");

  teams
    .command("list")
    .description("List all teams in the workspace")
    .addHelpText(
      "after",
      `
Examples:
  $ linear teams list
  $ linear teams list --pretty`,
    )
    .action(async () => {
      const globals = resolveGlobals(program);
      const client = createClient();
      await listTeams(client, globals);
    });

  teams
    .command("get [team]")
    .description("Get a team by name or key")
    .option("--team <team>", "Team name or key (alias for positional)")
    .addHelpText(
      "after",
      `
Examples:
  $ linear teams get Engineering
  $ linear teams get --team eng`,
    )
    .action(async (positional: string | undefined, opts: { team?: string }) => {
      const nameOrKey = positional ?? opts.team;
      if (!nameOrKey)
        emitError(ErrorCode.VALIDATION_ERROR, "team name or key required");
      const globals = resolveGlobals(program);
      const client = createClient();
      await getTeam(client, nameOrKey, globals);
    });

  teams.addHelpText(
    "after",
    `
Examples:
  $ linear teams list --pretty
  $ linear teams get Engineering`,
  );

  return teams;
}
