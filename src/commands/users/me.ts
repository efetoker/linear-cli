import type { LinearClient } from "@linear/sdk";
import type { GlobalOptions } from "../../cli/globals.js";
import { emitSuccess } from "../../infrastructure/output/success.js";

export async function getMe(
  client: LinearClient,
  globals: GlobalOptions,
): Promise<void> {
  const viewer = await client.viewer;
  emitSuccess(
    {
      user: {
        id: viewer.id,
        name: viewer.name,
        email: viewer.email,
        displayName: viewer.displayName,
      },
    },
    "users.me",
    globals,
  );
}
