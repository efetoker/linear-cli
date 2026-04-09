import { existsSync } from "node:fs";
import { execa, execaSync } from "execa";
import { beforeAll, describe, expect, it } from "vitest";

beforeAll(() => {
  if (!existsSync("dist/cli/main.js")) {
    execaSync("npm", ["run", "build"], { cwd: process.cwd() });
  }
});

describe("--help flag (R-08)", () => {
  it("root --help shows global flags and command groups", async () => {
    const result = await execa("node", ["dist/cli/main.js", "--help"], {
      reject: false,
    });
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("--pretty");
    expect(result.stdout).toContain("--dry-run");
    expect(result.stdout).toContain("--debug");
    expect(result.stdout).toContain("issues");
    expect(result.stdout).toContain("init");
  });

  it("issues --help shows subcommands", async () => {
    const result = await execa(
      "node",
      ["dist/cli/main.js", "issues", "--help"],
      { reject: false },
    );
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("list");
    expect(result.stdout).toContain("get");
    expect(result.stdout).toContain("create");
    expect(result.stdout).toContain("update");
  });

  it("issues list --help shows filter options", async () => {
    const result = await execa(
      "node",
      ["dist/cli/main.js", "issues", "list", "--help"],
      { reject: false },
    );
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("--team");
    expect(result.stdout).toContain("--state");
    expect(result.stdout).toContain("--limit");
  });

  it("init --help shows --no-verify option", async () => {
    const result = await execa("node", ["dist/cli/main.js", "init", "--help"], {
      reject: false,
    });
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("--no-verify");
  });
});
