import type { LinearClient, Project } from "@linear/sdk";
import type { GlobalOptions } from "../../cli/globals.js";
import { resolveTeam } from "../../infrastructure/api/resolver.js";
import { emitSuccess } from "../../infrastructure/output/success.js";

export type ListProjectsOpts = {
  team?: string;
};

export async function listProjects(
  client: LinearClient,
  opts: ListProjectsOpts,
  globals: GlobalOptions,
): Promise<void> {
  let rawNodes: Project[];
  if (opts.team) {
    const team = await resolveTeam(client, opts.team, { debug: globals.debug });
    const conn = await team.projects({ first: 250 });
    rawNodes = conn.nodes;
  } else {
    const conn = await client.projects({ first: 250 });
    rawNodes = conn.nodes;
  }
  const projects = rawNodes.map((p) => ({
    id: p.id,
    name: p.name,
    description: p.description ?? null,
    state: p.state,
    startDate: p.startDate ?? null,
    targetDate: p.targetDate ?? null,
    url: p.url,
  }));
  emitSuccess({ projects }, "projects.list", globals);
}
