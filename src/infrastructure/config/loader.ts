import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import envPaths from "env-paths";
import { ErrorCode } from "../../contracts/error-codes.js";
import { type Config, configSchema } from "./schema.js";

const paths = envPaths("linear-cli", { suffix: "" });
export const CONFIG_FILE = join(paths.config, "config.json");

export function loadConfig(): Config {
  if (!existsSync(CONFIG_FILE)) return {};
  try {
    const raw = JSON.parse(readFileSync(CONFIG_FILE, "utf8")) as unknown;
    return configSchema.parse(raw);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    throw Object.assign(new Error(`Config file invalid: ${message}`), {
      code: ErrorCode.CONFIG_ERROR,
    });
  }
}

export function saveConfig(config: Config): void {
  mkdirSync(paths.config, { recursive: true });
  writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2), { mode: 0o600 });
}
