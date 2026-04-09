import type { LinearClient } from "@linear/sdk";
import type { GlobalOptions } from "../../cli/globals.js";
import { ErrorCode } from "../../contracts/error-codes.js";
import { PRIORITY_MAP as PRIORITY } from "../../contracts/priority.js";
import {
  resolveIssueId,
  resolveLabel,
  resolveState,
  resolveUser,
} from "../../infrastructure/api/resolver.js";
import { emitDryRun } from "../../infrastructure/output/dry-run.js";
import { emitError } from "../../infrastructure/output/error.js";
import { emitSuccess } from "../../infrastructure/output/success.js";

export type UpdateIssueOpts = {
  title?: string;
  state?: string;
  assignee?: string;
  priority?: string;
  label?: string[];
  estimate?: string;
};

export async function updateIssue(
  client: LinearClient,
  id: string,
  opts: UpdateIssueOpts,
  globals: GlobalOptions,
): Promise<void> {
  const hasUpdate =
    opts.title !== undefined ||
    opts.state !== undefined ||
    opts.assignee !== undefined ||
    opts.priority !== undefined ||
    opts.label !== undefined ||
    opts.estimate !== undefined;

  if (!hasUpdate) {
    emitError(
      ErrorCode.VALIDATION_ERROR,
      "at least one field to update is required (--title, --state, --assignee, --priority, --label, --estimate)",
    );
  }

  const issue = await resolveIssueId(client, id, { debug: globals.debug });

  const teamId = opts.state ? (await issue.team)?.id : undefined;

  const [user, state, labels] = await Promise.all([
    opts.assignee
      ? resolveUser(client, opts.assignee, { debug: globals.debug })
      : Promise.resolve(undefined),
    opts.state && teamId
      ? resolveState(client, opts.state, teamId, { debug: globals.debug })
      : Promise.resolve(undefined),
    opts.label && opts.label.length > 0
      ? Promise.all(
          opts.label.map((labelName) =>
            resolveLabel(client, labelName, { debug: globals.debug }),
          ),
        )
      : Promise.resolve([]),
  ]);

  const input: Record<string, unknown> = {
    ...(opts.title !== undefined ? { title: opts.title } : {}),
    ...(state ? { stateId: state.id } : {}),
    ...(opts.priority !== undefined && PRIORITY[opts.priority] !== undefined
      ? { priority: PRIORITY[opts.priority] }
      : {}),
    ...(user ? { assigneeId: user.id } : {}),
    ...(labels.length > 0 ? { labelIds: labels.map((label) => label.id) } : {}),
    ...(opts.estimate !== undefined
      ? { estimate: parseInt(opts.estimate, 10) }
      : {}),
  };

  if (globals.dryRun) {
    emitDryRun(
      "issues.update",
      { issueId: issue.id, identifier: issue.identifier },
      input,
      globals,
    );
    return;
  }

  const payload = await client.updateIssue(
    issue.id,
    input as Parameters<typeof client.updateIssue>[1],
  );

  const updatedTitle = payload.issue
    ? (await payload.issue).title
    : issue.title;

  emitSuccess(
    {
      issue: {
        id: issue.id,
        identifier: issue.identifier,
        title: updatedTitle,
      },
    },
    "issues.update",
    globals,
  );
}
