import { createRequire } from "node:module";
import { Command } from "commander";
import { buildCommentsCommand } from "../commands/comments/index.js";
import { buildInitCommand } from "../commands/init/init.js";
import { buildIssuesCommand } from "../commands/issues/index.js";
import { buildLabelsCommand } from "../commands/labels/index.js";
import { buildProjectsCommand } from "../commands/projects/index.js";
import { buildStatesCommand } from "../commands/states/index.js";
import { buildTeamsCommand } from "../commands/teams/index.js";
import { buildUsersCommand } from "../commands/users/index.js";
import { ErrorCode } from "../contracts/error-codes.js";
import { emitError } from "../infrastructure/output/error.js";

const require = createRequire(import.meta.url);
const pkg = require("../../package.json") as { version: string };

process.on("uncaughtException", (err: unknown) => {
  const message = err instanceof Error ? err.message : String(err);
  emitError(ErrorCode.INTERNAL_ERROR, message);
});

export const program = new Command();

program
  .name("linear")
  .description("Agent-first Linear CLI")
  .version(pkg.version, "--version", "Print version and exit")
  .option("--pretty", "Output indented JSON")
  .option("--dry-run", "Preview mutations without executing (no API calls)")
  .option("--debug", "Verbose diagnostic output on stderr")
  .configureOutput({ writeErr: (str) => process.stderr.write(str) })
  .addHelpText(
    "after",
    `
Examples:
  $ linear init
  $ linear issues list --team Engineering --pretty
  $ linear --dry-run issues create --team ENG --title "Bug report"
  $ linear --debug issues get ENG-123`,
  );

program.addCommand(buildInitCommand(program));
program.addCommand(buildIssuesCommand(program));
program.addCommand(buildCommentsCommand(program));
program.addCommand(buildTeamsCommand(program));
program.addCommand(buildUsersCommand(program));
program.addCommand(buildLabelsCommand(program));
program.addCommand(buildStatesCommand(program));
program.addCommand(buildProjectsCommand(program));

await program.parseAsync(process.argv);
