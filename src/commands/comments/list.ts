import type { LinearClient } from "@linear/sdk";
import type { GlobalOptions } from "../../cli/globals.js";
import { resolveIssueId } from "../../infrastructure/api/resolver.js";
import { emitSuccess } from "../../infrastructure/output/success.js";

export type ListCommentsOpts = {
  limit: string;
};

export async function listComments(
  client: LinearClient,
  issueIdentifier: string,
  opts: ListCommentsOpts,
  globals: GlobalOptions,
): Promise<void> {
  const issue = await resolveIssueId(client, issueIdentifier, {
    debug: globals.debug,
  });

  const conn = await issue.comments({ first: parseInt(opts.limit, 10) || 25 });
  const nodes = conn.nodes;

  const resolvedComments = await Promise.all(
    nodes.map(async (comment) => {
      const user = await comment.user;
      return {
        id: comment.id,
        body: comment.body,
        createdAt: comment.createdAt,
        updatedAt: comment.updatedAt,
        user: user ? { id: user.id, name: user.name, email: user.email } : null,
      };
    }),
  );

  emitSuccess({ comments: resolvedComments }, "comments.list", globals);
}
