import type { LinearClient } from "@linear/sdk";
import type { GlobalOptions } from "../../cli/globals.js";
import { ErrorCode } from "../../contracts/error-codes.js";
import {
  resolveIssueId,
  resolveState,
} from "../../infrastructure/api/resolver.js";
import { emitDryRun } from "../../infrastructure/output/dry-run.js";
import { emitError } from "../../infrastructure/output/error.js";
import { emitSuccess } from "../../infrastructure/output/success.js";

export async function changeIssueState(
  client: LinearClient,
  id: string,
  stateName: string,
  globals: GlobalOptions,
): Promise<void> {
  const issue = await resolveIssueId(client, id, { debug: globals.debug });
  const teamId = (await issue.team)?.id;

  if (!teamId) {
    emitError(
      ErrorCode.VALIDATION_ERROR,
      "cannot resolve team for issue — state change requires a team",
    );
  }

  const state = await resolveState(client, stateName, teamId, {
    debug: globals.debug,
  });

  const input = {
    stateId: state.id,
  };

  if (globals.dryRun) {
    emitDryRun(
      "issues.state",
      { issueId: issue.id, identifier: issue.identifier },
      input,
      globals,
    );
    return;
  }

  await client.updateIssue(issue.id, input);

  emitSuccess(
    {
      issue: {
        id: issue.id,
        identifier: issue.identifier,
        stateId: state.id,
        stateName: state.name,
      },
    },
    "issues.state",
    globals,
  );
}
