import type { LinearClient } from "@linear/sdk";
import type { GlobalOptions } from "../../cli/globals.js";
import { PRIORITY_MAP } from "../../contracts/priority.js";
import {
  resolveProject,
  resolveTeam,
  resolveUser,
} from "../../infrastructure/api/resolver.js";
import { emitSuccess } from "../../infrastructure/output/success.js";
import { formatIssue } from "./format.js";

export type ListIssuesOpts = {
  team?: string;
  state?: string;
  assignee?: string;
  label?: string;
  project?: string;
  priority?: string;
  limit: string;
  after?: string;
};

export async function listIssues(
  client: LinearClient,
  opts: ListIssuesOpts,
  globals: GlobalOptions,
): Promise<void> {
  const filter: Record<string, unknown> = {};

  if (opts.team) {
    const team = await resolveTeam(client, opts.team, { debug: globals.debug });
    filter.team = { id: { eq: team.id } };
  }

  if (opts.assignee) {
    const user = await resolveUser(client, opts.assignee, {
      debug: globals.debug,
    });
    filter.assignee = { email: { eq: user.email } };
  }

  if (opts.state) {
    filter.state = { name: { eq: opts.state } };
  }

  if (opts.label) {
    filter.labels = { some: { name: { eq: opts.label } } };
  }

  if (opts.project) {
    const project = await resolveProject(client, opts.project, {
      debug: globals.debug,
    });
    filter.project = { id: { eq: project.id } };
  }

  if (opts.priority !== undefined) {
    const priorityNum = PRIORITY_MAP[opts.priority];
    if (priorityNum !== undefined) {
      filter.priority = { eq: priorityNum };
    }
  }

  const conn = await client.issues({
    first: parseInt(opts.limit, 10) || 25,
    after: opts.after,
    filter: Object.keys(filter).length > 0 ? filter : undefined,
  } as Parameters<typeof client.issues>[0]);

  const nodes = conn.nodes;
  const pageInfo = await conn.pageInfo;

  const resolvedNodes = await Promise.all(nodes.map(formatIssue));

  emitSuccess(
    {
      issues: resolvedNodes,
      pageInfo: {
        hasNextPage: pageInfo.hasNextPage,
        endCursor: pageInfo.endCursor ?? null,
      },
    },
    "issues.list",
    globals,
  );
}
