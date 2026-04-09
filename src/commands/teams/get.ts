import type { LinearClient } from "@linear/sdk";
import type { GlobalOptions } from "../../cli/globals.js";
import { resolveTeam } from "../../infrastructure/api/resolver.js";
import { emitSuccess } from "../../infrastructure/output/success.js";

export async function getTeam(
  client: LinearClient,
  nameOrKey: string,
  globals: GlobalOptions,
): Promise<void> {
  const team = await resolveTeam(client, nameOrKey, { debug: globals.debug });
  emitSuccess(
    {
      team: {
        id: team.id,
        name: team.name,
        key: team.key,
        description: team.description ?? null,
      },
    },
    "teams.get",
    globals,
  );
}
