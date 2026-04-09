import type { LinearClient, WorkflowState } from "@linear/sdk";
import type { GlobalOptions } from "../../cli/globals.js";
import { resolveTeam } from "../../infrastructure/api/resolver.js";
import { emitSuccess } from "../../infrastructure/output/success.js";

export type ListStatesOpts = {
  team?: string;
};

export async function listStates(
  client: LinearClient,
  opts: ListStatesOpts,
  globals: GlobalOptions,
): Promise<void> {
  let rawNodes: WorkflowState[];
  if (opts.team) {
    const team = await resolveTeam(client, opts.team, { debug: globals.debug });
    const conn = await team.states({ first: 250 });
    rawNodes = conn.nodes;
  } else {
    const conn = await client.workflowStates({ first: 250 });
    rawNodes = conn.nodes;
  }
  const states = rawNodes.map((s) => ({
    id: s.id,
    name: s.name,
    type: s.type,
    color: s.color,
    position: s.position,
  }));
  emitSuccess({ states }, "states.list", globals);
}
