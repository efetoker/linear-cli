import { Command } from "commander";
import { resolveGlobals } from "../../cli/globals.js";
import { ErrorCode } from "../../contracts/error-codes.js";
import { createClient } from "../../infrastructure/api/client.js";
import { emitError } from "../../infrastructure/output/error.js";
import { getProject } from "./get.js";
import { listProjects } from "./list.js";

export function buildProjectsCommand(program: Command): Command {
  const projects = new Command("projects").description("Project operations");

  projects
    .command("list")
    .description("List all projects in the workspace")
    .option("--team <team>", "Filter by team name or key")
    .addHelpText(
      "after",
      `
Examples:
  $ linear projects list
  $ linear projects list --team Engineering --pretty`,
    )
    .action(async (opts: { team?: string }) => {
      const globals = resolveGlobals(program);
      const client = createClient();
      await listProjects(client, opts, globals);
    });

  projects
    .command("get [project-id]")
    .description("Get a single project by name or UUID")
    .option("--project-id <id>", "Project UUID (alias for positional)")
    .addHelpText(
      "after",
      `
Examples:
  $ linear projects get "Q4 Roadmap"
  $ linear projects get --project-id abc-123-uuid`,
    )
    .action(
      async (positional: string | undefined, opts: { projectId?: string }) => {
        const id = positional ?? opts.projectId;
        if (!id)
          emitError(
            ErrorCode.VALIDATION_ERROR,
            "project name or UUID required",
          );
        const globals = resolveGlobals(program);
        const client = createClient();
        await getProject(client, id, globals);
      },
    );

  projects.addHelpText(
    "after",
    `
Examples:
  $ linear projects list --pretty
  $ linear projects get "Q4 Roadmap"`,
  );

  return projects;
}
