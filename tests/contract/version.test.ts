import { existsSync } from "node:fs";
import { execa, execaSync } from "execa";
import { beforeAll, describe, expect, it } from "vitest";

beforeAll(() => {
  if (!existsSync("dist/cli/main.js")) {
    execaSync("npm", ["run", "build"], { cwd: process.cwd() });
  }
});

describe("--version flag (R-07)", () => {
  it("prints version string and exits 0", async () => {
    const result = await execa("node", ["dist/cli/main.js", "--version"], {
      reject: false,
    });
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toMatch(/^\d+\.\d+\.\d+/);
  });
});
