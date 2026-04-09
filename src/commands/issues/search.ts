import type { LinearClient } from "@linear/sdk";
import type { GlobalOptions } from "../../cli/globals.js";
import { resolveTeam } from "../../infrastructure/api/resolver.js";
import { emitSuccess } from "../../infrastructure/output/success.js";
import { formatIssue } from "./format.js";

export type SearchIssuesOpts = {
  team?: string;
  limit: string;
};

export async function searchIssues(
  client: LinearClient,
  query: string,
  opts: SearchIssuesOpts,
  globals: GlobalOptions,
): Promise<void> {
  let filter: Record<string, unknown> | undefined;

  if (opts.team) {
    const team = await resolveTeam(client, opts.team, { debug: globals.debug });
    filter = { team: { id: { eq: team.id } } };
  }

  const payload = await client.searchIssues(query, {
    first: parseInt(opts.limit, 10) || 25,
    ...(filter ? { filter } : {}),
  } as Parameters<typeof client.searchIssues>[1]);

  const nodes = payload.nodes;
  const pageInfo = await payload.pageInfo;

  const resolvedNodes = await Promise.all(nodes.map(formatIssue));

  emitSuccess(
    {
      issues: resolvedNodes,
      pageInfo: {
        hasNextPage: pageInfo.hasNextPage,
        endCursor: pageInfo.endCursor ?? null,
      },
    },
    "issues.search",
    globals,
  );
}
