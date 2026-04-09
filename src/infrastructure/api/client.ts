import { LinearClient } from "@linear/sdk";
import { ErrorCode } from "../../contracts/error-codes.js";
import { loadConfig } from "../config/loader.js";
import { emitError } from "../output/error.js";

export function createClient(apiKey?: string): LinearClient {
  if (apiKey !== undefined && apiKey !== "") {
    return new LinearClient({ apiKey });
  }

  const config = loadConfig();

  if (!config.apiKey) {
    emitError(
      ErrorCode.AUTH_ERROR,
      "No API key configured. Run `linear init` first.",
    );
  }

  return new LinearClient({ apiKey: config.apiKey });
}
