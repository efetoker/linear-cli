import type { ErrorCode } from "../../contracts/error-codes.js";

export function emitError(
  code: ErrorCode,
  message: string,
  detail?: unknown,
): never {
  const detail_str =
    detail !== undefined ? `\n  detail: ${JSON.stringify(detail)}` : "";
  process.stderr.write(`error [${code}]: ${message}${detail_str}\n`);
  process.exit(1);
}
