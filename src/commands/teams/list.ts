import type { LinearClient } from "@linear/sdk";
import type { GlobalOptions } from "../../cli/globals.js";
import { emitSuccess } from "../../infrastructure/output/success.js";

export async function listTeams(
  client: LinearClient,
  globals: GlobalOptions,
): Promise<void> {
  const conn = await client.teams({ first: 250 });
  const teams = conn.nodes.map((t) => ({
    id: t.id,
    name: t.name,
    key: t.key,
    description: t.description ?? null,
  }));
  emitSuccess({ teams }, "teams.list", globals);
}
