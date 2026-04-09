import type { IssueLabel, LinearClient } from "@linear/sdk";
import type { GlobalOptions } from "../../cli/globals.js";
import { resolveTeam } from "../../infrastructure/api/resolver.js";
import { emitSuccess } from "../../infrastructure/output/success.js";

export type ListLabelsOpts = {
  team?: string;
};

export async function listLabels(
  client: LinearClient,
  opts: ListLabelsOpts,
  globals: GlobalOptions,
): Promise<void> {
  let rawNodes: IssueLabel[];
  if (opts.team) {
    const team = await resolveTeam(client, opts.team, { debug: globals.debug });
    const conn = await team.labels({ first: 250 });
    rawNodes = conn.nodes;
  } else {
    const conn = await client.issueLabels({ first: 250 });
    rawNodes = conn.nodes;
  }
  const labels = rawNodes.map((l) => ({
    id: l.id,
    name: l.name,
    color: l.color,
    description: l.description ?? null,
  }));
  emitSuccess({ labels }, "labels.list", globals);
}
