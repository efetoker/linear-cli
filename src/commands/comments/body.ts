import { readFileSync } from "node:fs";
import { ErrorCode } from "../../contracts/error-codes.js";
import { emitError } from "../../infrastructure/output/error.js";

export function resolveBody(opts: {
  body?: string;
  bodyFile?: string;
}): string {
  if (opts.bodyFile) {
    try {
      return readFileSync(opts.bodyFile, "utf-8");
    } catch {
      emitError(
        ErrorCode.VALIDATION_ERROR,
        `Cannot read file: ${opts.bodyFile}`,
      );
    }
  }

  if (opts.body) {
    return opts.body;
  }

  emitError(ErrorCode.VALIDATION_ERROR, "--body or --body-file is required");
}
