import type { LinearClient } from "@linear/sdk";
import type { GlobalOptions } from "../../cli/globals.js";
import { ErrorCode } from "../../contracts/error-codes.js";
import { resolveIssueId } from "../../infrastructure/api/resolver.js";
import { emitDryRun } from "../../infrastructure/output/dry-run.js";
import { emitError } from "../../infrastructure/output/error.js";
import { emitSuccess } from "../../infrastructure/output/success.js";
import { resolveBody } from "./body.js";

export type AddCommentOpts = {
  body?: string;
  bodyFile?: string;
};

export async function addComment(
  client: LinearClient,
  issueIdentifier: string,
  opts: AddCommentOpts,
  globals: GlobalOptions,
): Promise<void> {
  const body = resolveBody(opts);

  const issue = await resolveIssueId(client, issueIdentifier, {
    debug: globals.debug,
  });

  const input = {
    issueId: issue.id,
    body,
  };

  if (globals.dryRun) {
    emitDryRun(
      "comments.add",
      { issueId: issue.id, issueIdentifier },
      input,
      globals,
    );
    return;
  }

  const payload = await client.createComment(input);

  if (!payload.success || !payload.comment) {
    emitError(ErrorCode.API_ERROR, "Comment creation failed");
  }

  const comment = await payload.comment;
  const user = await comment.user;
  emitSuccess(
    {
      comment: {
        id: comment.id,
        body: comment.body,
        createdAt: comment.createdAt,
        user: user ? { id: user.id, name: user.name, email: user.email } : null,
      },
    },
    "comments.add",
    globals,
  );
}
