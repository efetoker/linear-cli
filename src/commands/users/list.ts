import type { LinearClient } from "@linear/sdk";
import type { GlobalOptions } from "../../cli/globals.js";
import { emitSuccess } from "../../infrastructure/output/success.js";

export async function listUsers(
  client: LinearClient,
  globals: GlobalOptions,
): Promise<void> {
  const conn = await client.users({ first: 250 });
  const users = conn.nodes.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    displayName: u.displayName,
    active: u.active,
  }));
  emitSuccess({ users }, "users.list", globals);
}
