import { createInterface } from "node:readline";
import type { LinearClient } from "@linear/sdk";
import type { GlobalOptions } from "../../cli/globals.js";
import { ErrorCode } from "../../contracts/error-codes.js";
import { resolveIssueId } from "../../infrastructure/api/resolver.js";
import { emitDryRun } from "../../infrastructure/output/dry-run.js";
import { emitError } from "../../infrastructure/output/error.js";
import { emitSuccess } from "../../infrastructure/output/success.js";

async function confirmDeletion(prompt: string): Promise<boolean> {
  const rl = createInterface({ input: process.stdin, output: process.stderr });
  try {
    const answer = await new Promise<string>((resolve) => {
      rl.question(prompt, resolve);
    });
    return /^(y|yes)$/i.test(answer.trim());
  } finally {
    rl.close();
  }
}

export async function deleteIssue(
  client: LinearClient,
  id: string,
  opts: { yes?: boolean },
  globals: GlobalOptions,
): Promise<void> {
  if (!id) {
    emitError(
      ErrorCode.VALIDATION_ERROR,
      "issue identifier required (e.g. ENG-123)",
    );
  }

  const issue = await resolveIssueId(client, id, { debug: globals.debug });

  if (!opts.yes) {
    const confirmed = await confirmDeletion(
      `Delete issue ${issue.identifier} '${issue.title}'? [y/N] `,
    );
    if (!confirmed) {
      emitError(ErrorCode.VALIDATION_ERROR, "deletion cancelled");
    }
  }

  const input = { archive: true };

  if (globals.dryRun) {
    emitDryRun(
      "issues.delete",
      { issueId: issue.id, identifier: issue.identifier },
      input,
      globals,
    );
    return;
  }

  await client.archiveIssue(issue.id);

  emitSuccess(
    {
      issue: {
        id: issue.id,
        identifier: issue.identifier,
        archived: true,
      },
    },
    "issues.delete",
    globals,
  );
}
