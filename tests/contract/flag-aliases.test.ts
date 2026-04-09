import { existsSync } from "node:fs";
import { execa, execaSync } from "execa";
import { beforeAll, describe, expect, it } from "vitest";

beforeAll(() => {
  if (!existsSync("dist/cli/main.js")) {
    execaSync("npm", ["run", "build"], { cwd: process.cwd() });
  }
});

describe("flag aliases — positional and --flag form (R-26)", () => {
  it("issues get with positional argument exits as not-implemented (not parse error)", async () => {
    const result = await execa(
      "node",
      ["dist/cli/main.js", "issues", "get", "ENG-123"],
      { reject: false },
    );
    expect(result.exitCode).toBe(1);
    expect(result.stderr).toContain("error [");
    expect(result.stderr).not.toContain("unknown option");
    expect(result.stderr).not.toContain("error: missing");
  });

  it("issues get with --issue-id flag exits as not-implemented (not parse error)", async () => {
    const result = await execa(
      "node",
      ["dist/cli/main.js", "issues", "get", "--issue-id", "ENG-123"],
      { reject: false },
    );
    expect(result.exitCode).toBe(1);
    expect(result.stderr).toContain("error [");
    expect(result.stderr).not.toContain("unknown option");
  });

  it("both forms produce same exit code", async () => {
    const positional = await execa(
      "node",
      ["dist/cli/main.js", "issues", "get", "ENG-123"],
      { reject: false },
    );
    const flagForm = await execa(
      "node",
      ["dist/cli/main.js", "issues", "get", "--issue-id", "ENG-123"],
      { reject: false },
    );
    expect(positional.exitCode).toBe(flagForm.exitCode);
  });
});
