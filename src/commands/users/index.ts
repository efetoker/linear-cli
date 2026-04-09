import { Command } from "commander";
import { resolveGlobals } from "../../cli/globals.js";
import { createClient } from "../../infrastructure/api/client.js";
import { listUsers } from "./list.js";
import { getMe } from "./me.js";

export function buildUsersCommand(program: Command): Command {
  const users = new Command("users").description("User operations");

  users
    .command("list")
    .description("List all users in the workspace")
    .addHelpText(
      "after",
      `
Examples:
  $ linear users list
  $ linear users list --pretty`,
    )
    .action(async () => {
      const globals = resolveGlobals(program);
      const client = createClient();
      await listUsers(client, globals);
    });

  users
    .command("me")
    .description("Get the authenticated user")
    .addHelpText(
      "after",
      `
Examples:
  $ linear users me
  $ linear users me --pretty`,
    )
    .action(async () => {
      const globals = resolveGlobals(program);
      const client = createClient();
      await getMe(client, globals);
    });

  users.addHelpText(
    "after",
    `
Examples:
  $ linear users list --pretty
  $ linear users me`,
  );

  return users;
}
