import type { LinearClient } from "@linear/sdk";
import type { GlobalOptions } from "../../cli/globals.js";
import {
  resolveIssueId,
  resolveUser,
} from "../../infrastructure/api/resolver.js";
import { emitDryRun } from "../../infrastructure/output/dry-run.js";
import { emitSuccess } from "../../infrastructure/output/success.js";

export async function assignIssue(
  client: LinearClient,
  id: string,
  userIdentifier: string,
  globals: GlobalOptions,
): Promise<void> {
  const issue = await resolveIssueId(client, id, { debug: globals.debug });
  const user = await resolveUser(client, userIdentifier, {
    debug: globals.debug,
  });

  const input = {
    assigneeId: user.id,
  };

  if (globals.dryRun) {
    emitDryRun(
      "issues.assign",
      { issueId: issue.id, identifier: issue.identifier },
      input,
      globals,
    );
    return;
  }

  await client.updateIssue(issue.id, input);

  emitSuccess(
    {
      issue: {
        id: issue.id,
        identifier: issue.identifier,
        assigneeId: user.id,
        assigneeName: user.name,
      },
    },
    "issues.assign",
    globals,
  );
}
