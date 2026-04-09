import { Command } from "commander";
import { resolveGlobals } from "../../cli/globals.js";
import { ErrorCode } from "../../contracts/error-codes.js";
import { createClient } from "../../infrastructure/api/client.js";
import { emitError } from "../../infrastructure/output/error.js";
import { addComment } from "./add.js";
import { listComments } from "./list.js";
import { replyToComment } from "./reply.js";

export function buildCommentsCommand(program: Command): Command {
  const comments = new Command("comments").description("Comment operations");

  comments
    .command("list [issue-id]")
    .description("List comments on an issue")
    .option("--issue-id <id>", "Issue identifier (alias for positional)")
    .option("--limit <n>", "Maximum results (default: 25)", "25")
    .addHelpText(
      "after",
      `
Examples:
  $ linear comments list ENG-123
  $ linear comments list --issue-id ENG-123 --pretty`,
    )
    .action(
      async (
        positional: string | undefined,
        opts: { issueId?: string; limit: string },
      ) => {
        const id = positional ?? opts.issueId;
        if (!id)
          emitError(
            ErrorCode.VALIDATION_ERROR,
            "issue identifier required (e.g. ENG-123)",
          );
        const globals = resolveGlobals(program);
        const client = createClient();
        await listComments(client, id, opts, globals);
      },
    );

  comments
    .command("add [issue-id]")
    .description("Add a comment to an issue")
    .option("--issue-id <id>", "Issue identifier (alias for positional)")
    .option("--body <text>", "Comment body text (markdown)")
    .option("--body-file <path>", "Read comment body from file")
    .addHelpText(
      "after",
      `
Examples:
  $ linear comments add ENG-123 --body "Looks good to me"
  $ linear comments add --issue-id ENG-123 --body-file ./comment.md`,
    )
    .action(
      async (
        positional: string | undefined,
        opts: { issueId?: string; body?: string; bodyFile?: string },
      ) => {
        const id = positional ?? opts.issueId;
        if (!id)
          emitError(
            ErrorCode.VALIDATION_ERROR,
            "issue identifier required (e.g. ENG-123)",
          );
        const globals = resolveGlobals(program);
        const client = createClient();
        await addComment(client, id, opts, globals);
      },
    );

  comments
    .command("reply [comment-id]")
    .description("Reply to an existing comment (threaded)")
    .option("--comment-id <id>", "Comment UUID (alias for positional)")
    .option("--body <text>", "Reply body text (markdown)")
    .option("--body-file <path>", "Read reply body from file")
    .addHelpText(
      "after",
      `
Examples:
  $ linear comments reply <comment-uuid> --body "Done, fixed in PR #42"
  $ linear comments reply --comment-id <uuid> --body-file ./reply.md`,
    )
    .action(
      async (
        positional: string | undefined,
        opts: { commentId?: string; body?: string; bodyFile?: string },
      ) => {
        const id = positional ?? opts.commentId;
        if (!id) emitError(ErrorCode.VALIDATION_ERROR, "comment UUID required");
        const globals = resolveGlobals(program);
        const client = createClient();
        await replyToComment(client, id, opts, globals);
      },
    );

  comments.addHelpText(
    "after",
    `
Examples:
  $ linear comments list ENG-123 --pretty
  $ linear comments add ENG-123 --body "LGTM"
  $ linear comments reply <comment-uuid> --body "Got it"`,
  );

  return comments;
}
