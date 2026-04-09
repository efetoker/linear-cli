import type { LinearClient } from "@linear/sdk";
import type { GlobalOptions } from "../../cli/globals.js";
import { ErrorCode } from "../../contracts/error-codes.js";
import { emitDryRun } from "../../infrastructure/output/dry-run.js";
import { emitError } from "../../infrastructure/output/error.js";
import { emitSuccess } from "../../infrastructure/output/success.js";
import { resolveBody } from "./body.js";

export type ReplyCommentOpts = {
  body?: string;
  bodyFile?: string;
};

export async function replyToComment(
  client: LinearClient,
  commentId: string,
  opts: ReplyCommentOpts,
  globals: GlobalOptions,
): Promise<void> {
  const body = resolveBody(opts);

  let parentComment: Awaited<ReturnType<typeof client.comment>> | undefined;
  try {
    parentComment = await client.comment({ id: commentId });
  } catch {
    emitError(ErrorCode.NOT_FOUND, `Comment not found: "${commentId}"`);
  }

  if (!parentComment) {
    emitError(ErrorCode.NOT_FOUND, `Comment not found: "${commentId}"`);
  }

  const issue = await parentComment.issue;
  if (!issue) {
    emitError(ErrorCode.NOT_FOUND, `Comment not found: "${commentId}"`);
  }

  const input = {
    issueId: issue.id,
    body,
    parentId: commentId,
  };

  if (globals.dryRun) {
    emitDryRun(
      "comments.reply",
      { commentId, issueId: issue.id },
      input,
      globals,
    );
    return;
  }

  const payload = await client.createComment(input);
  if (!payload.success || !payload.comment) {
    emitError(ErrorCode.API_ERROR, "Reply creation failed");
  }

  const comment = await payload.comment;
  const user = await comment.user;
  emitSuccess(
    {
      comment: {
        id: comment.id,
        body: comment.body,
        createdAt: comment.createdAt,
        parentId: commentId,
        user: user ? { id: user.id, name: user.name, email: user.email } : null,
      },
    },
    "comments.reply",
    globals,
  );
}
