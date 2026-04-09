import { existsSync, unlinkSync } from "node:fs";
import { execa, execaSync } from "execa";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { CONFIG_FILE } from "../../src/infrastructure/config/loader.js";

beforeAll(() => {
  if (!existsSync("dist/cli/main.js")) {
    execaSync("npm", ["run", "build"], { cwd: process.cwd() });
  }
});

afterEach(() => {
  // Clean up config written during tests (T-03-01: no test key leakage)
  if (existsSync(CONFIG_FILE)) {
    unlinkSync(CONFIG_FILE);
  }
});

describe("linear init (R-01)", () => {
  it("--no-verify: writes config file and emits success JSON when key piped via stdin", async () => {
    const result = await execa(
      "node",
      ["dist/cli/main.js", "init", "--no-verify"],
      {
        reject: false,
        input: "lin_api_test_key_12345\n",
      },
    );

    expect(result.exitCode).toBe(0);

    // Stdout must be valid JSON success envelope
    const parsed = JSON.parse(result.stdout.trim()) as Record<string, unknown>;
    expect(parsed.ok).toBe(true);
    const data = parsed.data as Record<string, unknown>;
    expect(data.configFile).toBe(CONFIG_FILE);
    expect(data.authVerified).toBe(false); // --no-verify skips auth

    // Config file must exist
    expect(existsSync(CONFIG_FILE)).toBe(true);
  });

  it("--no-verify: exits non-zero when empty key piped via stdin", async () => {
    const result = await execa(
      "node",
      ["dist/cli/main.js", "init", "--no-verify"],
      {
        reject: false,
        input: "\n",
      },
    );
    expect(result.exitCode).toBe(1);
    expect(result.stdout).toBe("");
    expect(result.stderr).toContain("error [VALIDATION_ERROR]");
  });
});
