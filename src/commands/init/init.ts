import { createInterface } from "node:readline";
import { LinearClient } from "@linear/sdk";
import { Command } from "commander";
import { resolveGlobals } from "../../cli/globals.js";
import { ErrorCode } from "../../contracts/error-codes.js";
import {
  CONFIG_FILE,
  loadConfig,
  saveConfig,
} from "../../infrastructure/config/loader.js";
import { debugLog } from "../../infrastructure/logging/debug.js";
import { emitError } from "../../infrastructure/output/error.js";
import { emitSuccess } from "../../infrastructure/output/success.js";

function promptLine(question: string): Promise<string> {
  return new Promise((resolve) => {
    const rl = createInterface({
      input: process.stdin,
      output: process.stderr,
    });
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

async function verifyApiKey(apiKey: string, debug: boolean): Promise<boolean> {
  try {
    debugLog("verifying API key against Linear API", undefined, { debug });
    const client = new LinearClient({ apiKey });
    const viewer = await client.viewer;
    debugLog("auth verified", { id: viewer.id, name: viewer.name }, { debug });
    return true;
  } catch (err) {
    debugLog("auth verification failed", err, { debug });
    return false;
  }
}

export function buildInitCommand(program: Command): Command {
  const cmd = new Command("init")
    .description("Configure your Linear API key")
    .option("--no-verify", "Skip API key verification against Linear")
    .addHelpText(
      "after",
      `
Examples:
  $ linear init
  $ linear init --no-verify`,
    )
    .action(async (opts: { verify: boolean }) => {
      const globals = resolveGlobals(program);

      // Load existing config to preserve other fields (e.g. baseUrl)
      let config = loadConfig();

      // Prompt for API key — write question to stderr so stdout stays clean
      const apiKey = await promptLine("Enter your Linear API key: ");

      if (!apiKey) {
        emitError(ErrorCode.VALIDATION_ERROR, "API key cannot be empty");
      }

      let authVerified = false;
      if (opts.verify !== false) {
        process.stderr.write("Verifying API key...\n");
        authVerified = await verifyApiKey(apiKey, globals.debug);
        if (!authVerified) {
          emitError(
            ErrorCode.AUTH_ERROR,
            "API key verification failed — check the key and try again, or use --no-verify to skip",
          );
        }
        process.stderr.write("API key verified.\n");
      }

      config = { ...config, apiKey };
      saveConfig(config);

      emitSuccess({ configFile: CONFIG_FILE, authVerified }, "init", globals);
    });

  return cmd;
}
