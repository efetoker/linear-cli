import { Command } from "commander";
import { resolveGlobals } from "../../cli/globals.js";
import { ErrorCode } from "../../contracts/error-codes.js";
import { createClient } from "../../infrastructure/api/client.js";
import { emitError } from "../../infrastructure/output/error.js";
import { assignIssue } from "./assign.js";
import { createIssue } from "./create.js";
import { deleteIssue } from "./delete.js";
import { getIssue } from "./get.js";
import { listIssues } from "./list.js";
import { searchIssues } from "./search.js";
import { changeIssueState } from "./state.js";
import { updateIssue } from "./update.js";

export function buildIssuesCommand(program: Command): Command {
  const issues = new Command("issues").description("Issue operations");

  issues
    .command("list")
    .description("List issues with optional filters")
    .option("--team <team>", "Filter by team name or key")
    .option("--state <state>", "Filter by workflow state name")
    .option("--assignee <assignee>", "Filter by assignee email or display name")
    .option("--label <label>", "Filter by label name")
    .option("--project <project>", "Filter by project name or UUID")
    .option(
      "--priority <priority>",
      "Filter by priority (urgent|high|normal|low|no)",
    )
    .option("--limit <n>", "Maximum results (default: 25)", "25")
    .option("--after <cursor>", "Pagination cursor from previous response")
    .addHelpText(
      "after",
      `
Examples:
  $ linear issues list --team Engineering
  $ linear issues list --state "In Progress" --limit 10 --pretty
  $ linear issues list --after <cursor>`,
    )
    .action(
      async (opts: {
        team?: string;
        state?: string;
        assignee?: string;
        label?: string;
        project?: string;
        priority?: string;
        limit: string;
        after?: string;
      }) => {
        const globals = resolveGlobals(program);
        const client = createClient();
        await listIssues(client, opts, globals);
      },
    );

  issues
    .command("get [issue-id]")
    .description("Get a single issue by identifier (e.g. ENG-123) or UUID")
    .option("--issue-id <id>", "Issue identifier (alias for positional)")
    .addHelpText(
      "after",
      `
Examples:
  $ linear issues get ENG-123
  $ linear issues get --issue-id ENG-123`,
    )
    .action(
      async (positional: string | undefined, opts: { issueId?: string }) => {
        const id = positional ?? opts.issueId;
        if (!id)
          emitError(
            ErrorCode.VALIDATION_ERROR,
            "issue identifier required (e.g. ENG-123)",
          );
        const globals = resolveGlobals(program);
        const client = createClient();
        await getIssue(client, id, globals);
      },
    );

  issues
    .command("search [query]")
    .description("Full-text search issues")
    .option("--query <q>", "Search query (alias for positional)")
    .option("--team <team>", "Scope search to a team")
    .option("--limit <n>", "Maximum results (default: 25)", "25")
    .addHelpText(
      "after",
      `
Examples:
  $ linear issues search "payment bug"
  $ linear issues search --query "payment bug" --team Engineering`,
    )
    .action(
      async (
        positional: string | undefined,
        opts: { query?: string; team?: string; limit: string },
      ) => {
        const query = positional ?? opts.query;
        if (!query)
          emitError(ErrorCode.VALIDATION_ERROR, "search query required");
        const globals = resolveGlobals(program);
        const client = createClient();
        await searchIssues(client, query, opts, globals);
      },
    );

  issues
    .command("create")
    .description("Create a new issue")
    .requiredOption("--title <title>", "Issue title (required)")
    .requiredOption("--team <team>", "Team name or key (required)")
    .option("--description <desc>", "Issue description (markdown)")
    .option("--state <state>", "Initial workflow state name")
    .option("--priority <priority>", "Priority (urgent|high|normal|low)")
    .option("--assignee <assignee>", "Assignee email or display name")
    .option(
      "--label <label>",
      "Label name (repeatable)",
      (v: string, a: string[]) => [...a, v],
      [] as string[],
    )
    .option("--project <project>", "Project name or UUID")
    .option("--estimate <n>", "Story point estimate")
    .addHelpText(
      "after",
      `
Examples:
  $ linear issues create --team Engineering --title "Bug report"
  $ linear --dry-run issues create --team ENG --title "New feature" --assignee jane@co.com`,
    )
    .action(
      async (opts: {
        title: string;
        team: string;
        description?: string;
        state?: string;
        priority?: string;
        assignee?: string;
        label: string[];
        project?: string;
        estimate?: string;
      }) => {
        const globals = resolveGlobals(program);
        const client = createClient();
        await createIssue(client, opts, globals);
      },
    );

  issues
    .command("update [issue-id]")
    .description("Update fields on an existing issue")
    .option("--issue-id <id>", "Issue identifier (alias for positional)")
    .option("--title <title>", "New title")
    .option("--state <state>", "New workflow state name")
    .option("--assignee <assignee>", "New assignee email or display name")
    .option("--priority <priority>", "New priority")
    .option(
      "--label <label>",
      "New label (repeatable)",
      (v: string, a: string[]) => [...a, v],
      [] as string[],
    )
    .option("--estimate <n>", "New estimate")
    .addHelpText(
      "after",
      `
Examples:
  $ linear issues update ENG-123 --state Done
  $ linear issues update --issue-id ENG-123 --assignee jane@co.com`,
    )
    .action(
      async (
        positional: string | undefined,
        opts: {
          issueId?: string;
          title?: string;
          state?: string;
          assignee?: string;
          priority?: string;
          label: string[];
          estimate?: string;
        },
      ) => {
        const id = positional ?? opts.issueId;
        if (!id)
          emitError(
            ErrorCode.VALIDATION_ERROR,
            "issue identifier required (e.g. ENG-123)",
          );
        const globals = resolveGlobals(program);
        const client = createClient();
        await updateIssue(client, id, opts, globals);
      },
    );

  issues
    .command("assign [issue-id] [user]")
    .description("Assign an issue to a user")
    .option("--issue-id <id>", "Issue identifier (alias for positional)")
    .option(
      "--user <user>",
      "User email or display name (alias for positional)",
    )
    .addHelpText(
      "after",
      `
Examples:
  $ linear issues assign ENG-123 jane@co.com
  $ linear --dry-run issues assign ENG-123 jane@co.com`,
    )
    .action(
      async (
        positionalId: string | undefined,
        positionalUser: string | undefined,
        opts: { issueId?: string; user?: string },
      ) => {
        const id = positionalId ?? opts.issueId;
        const user = positionalUser ?? opts.user;
        if (!id)
          emitError(
            ErrorCode.VALIDATION_ERROR,
            "issue identifier required (e.g. ENG-123)",
          );
        if (!user)
          emitError(
            ErrorCode.VALIDATION_ERROR,
            "user (email or display name) required",
          );
        const globals = resolveGlobals(program);
        const client = createClient();
        await assignIssue(client, id, user, globals);
      },
    );

  issues
    .command("state [issue-id] [state-name]")
    .description("Change an issue's workflow state")
    .option("--issue-id <id>", "Issue identifier (alias for positional)")
    .option("--state-name <name>", "Workflow state name (alias for positional)")
    .addHelpText(
      "after",
      `
Examples:
  $ linear issues state ENG-123 Done
  $ linear --dry-run issues state --issue-id ENG-123 --state-name "In Progress"`,
    )
    .action(
      async (
        positionalId: string | undefined,
        positionalState: string | undefined,
        opts: { issueId?: string; stateName?: string },
      ) => {
        const id = positionalId ?? opts.issueId;
        const stateName = positionalState ?? opts.stateName;
        if (!id)
          emitError(
            ErrorCode.VALIDATION_ERROR,
            "issue identifier required (e.g. ENG-123)",
          );
        if (!stateName)
          emitError(ErrorCode.VALIDATION_ERROR, "state name required");
        const globals = resolveGlobals(program);
        const client = createClient();
        await changeIssueState(client, id, stateName, globals);
      },
    );

  issues
    .command("delete [issue-id]")
    .description("Delete an issue")
    .option("--issue-id <id>", "Issue identifier (alias for positional)")
    .option("--yes", "Skip confirmation prompt")
    .addHelpText(
      "after",
      `
Examples:
  $ linear issues delete ENG-123
  $ linear --dry-run issues delete ENG-123 --yes`,
    )
    .action(
      async (
        positionalId: string | undefined,
        opts: { issueId?: string; yes?: boolean },
      ) => {
        const id = positionalId ?? opts.issueId;
        if (!id)
          emitError(
            ErrorCode.VALIDATION_ERROR,
            "issue identifier required (e.g. ENG-123)",
          );
        if (!opts.yes && process.stdout.isTTY !== true) {
          emitError(
            ErrorCode.VALIDATION_ERROR,
            "confirmation required — use --yes to skip prompt in non-interactive mode",
          );
        }
        const globals = resolveGlobals(program);
        const client = createClient();
        await deleteIssue(client, id, opts.yes ? { yes: true } : {}, globals);
      },
    );

  issues.addHelpText(
    "after",
    `
Examples:
  $ linear issues list --team Engineering --pretty
  $ linear issues get ENG-123
  $ linear issues create --team ENG --title "Bug"
  $ linear issues update ENG-123 --state Done
  $ linear issues assign ENG-123 jane@co.com
  $ linear issues state ENG-123 Done
  $ linear issues delete ENG-123 --yes`,
  );

  return issues;
}
