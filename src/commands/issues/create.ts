import type { LinearClient } from "@linear/sdk";
import type { GlobalOptions } from "../../cli/globals.js";
import { ErrorCode } from "../../contracts/error-codes.js";
import { PRIORITY_MAP as PRIORITY } from "../../contracts/priority.js";
import {
  resolveLabel,
  resolveProject,
  resolveState,
  resolveTeam,
  resolveUser,
} from "../../infrastructure/api/resolver.js";
import { emitDryRun } from "../../infrastructure/output/dry-run.js";
import { emitError } from "../../infrastructure/output/error.js";
import { emitSuccess } from "../../infrastructure/output/success.js";

export type CreateIssueOpts = {
  team: string;
  title: string;
  description?: string;
  state?: string;
  priority?: string;
  assignee?: string;
  label?: string[];
  project?: string;
  estimate?: string;
};

export async function createIssue(
  client: LinearClient,
  opts: CreateIssueOpts,
  globals: GlobalOptions,
): Promise<void> {
  const team = await resolveTeam(client, opts.team, { debug: globals.debug });

  const [user, state, label, project] = await Promise.all([
    opts.assignee
      ? resolveUser(client, opts.assignee, { debug: globals.debug })
      : Promise.resolve(undefined),
    opts.state
      ? resolveState(client, opts.state, team.id, { debug: globals.debug })
      : Promise.resolve(undefined),
    opts.label && opts.label.length > 0
      ? Promise.all(
          opts.label.map((labelName) =>
            resolveLabel(client, labelName, { debug: globals.debug }),
          ),
        )
      : Promise.resolve([]),
    opts.project
      ? resolveProject(client, opts.project, { debug: globals.debug })
      : Promise.resolve(undefined),
  ]);

  const input: Record<string, unknown> = {
    teamId: team.id,
    title: opts.title,
    ...(opts.description ? { description: opts.description } : {}),
    ...(state ? { stateId: state.id } : {}),
    ...(opts.priority !== undefined && PRIORITY[opts.priority] !== undefined
      ? { priority: PRIORITY[opts.priority] }
      : {}),
    ...(user ? { assigneeId: user.id } : {}),
    ...(label.length > 0 ? { labelIds: label.map((item) => item.id) } : {}),
    ...(project ? { projectId: project.id } : {}),
    ...(opts.estimate ? { estimate: parseInt(opts.estimate, 10) } : {}),
  };

  if (globals.dryRun) {
    emitDryRun(
      "issues.create",
      { teamId: team.id, teamName: team.name },
      input,
      globals,
    );
    return;
  }

  const payload = await client.createIssue(
    input as Parameters<typeof client.createIssue>[0],
  );

  if (!payload.success || !payload.issue) {
    emitError(ErrorCode.API_ERROR, "Issue creation failed");
  }

  const issue = await payload.issue;
  emitSuccess(
    {
      issue: { id: issue.id, identifier: issue.identifier, title: issue.title },
    },
    "issues.create",
    globals,
  );
}
