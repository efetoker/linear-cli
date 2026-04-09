import type { LinearClient } from "@linear/sdk";
import type { GlobalOptions } from "../../cli/globals.js";
import { resolveIssueId } from "../../infrastructure/api/resolver.js";
import { emitSuccess } from "../../infrastructure/output/success.js";
import { formatIssue } from "./format.js";

export async function getIssue(
  client: LinearClient,
  id: string,
  globals: GlobalOptions,
): Promise<void> {
  const issue = await resolveIssueId(client, id, { debug: globals.debug });
  const formatted = await formatIssue(issue);

  emitSuccess({ issue: formatted }, "issues.get", globals);
}
