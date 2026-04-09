import type { LinearClient } from "@linear/sdk";
import type { GlobalOptions } from "../../cli/globals.js";
import { resolveProject } from "../../infrastructure/api/resolver.js";
import { emitSuccess } from "../../infrastructure/output/success.js";

export async function getProject(
  client: LinearClient,
  nameOrId: string,
  globals: GlobalOptions,
): Promise<void> {
  const p = await resolveProject(client, nameOrId, { debug: globals.debug });
  emitSuccess(
    {
      project: {
        id: p.id,
        name: p.name,
        description: p.description ?? null,
        state: p.state,
        startDate: p.startDate ?? null,
        targetDate: p.targetDate ?? null,
        url: p.url,
      },
    },
    "projects.get",
    globals,
  );
}
