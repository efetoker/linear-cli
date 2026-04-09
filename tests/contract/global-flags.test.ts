import { existsSync } from "node:fs";
import { execa, execaSync } from "execa";
import { beforeAll, describe, expect, it } from "vitest";

beforeAll(() => {
  if (!existsSync("dist/cli/main.js")) {
    execaSync("npm", ["run", "build"], { cwd: process.cwd() });
  }
});

describe("global flags (R-04, R-05, R-06)", () => {
  it("--pretty is accepted without 'unknown option' error (R-04)", async () => {
    const result = await execa(
      "node",
      ["dist/cli/main.js", "--pretty", "issues", "list"],
      { reject: false },
    );
    // Stub exits 1 (not-implemented) — but NOT because of unknown option
    expect(result.exitCode).toBe(1);
    expect(result.stderr).toContain("error [");
    expect(result.stderr).not.toContain("unknown option");
    // stdout is empty — errors are on stderr only
    expect(result.stdout).toBe("");
  });

  it("--dry-run is accepted without 'unknown option' error (R-05)", async () => {
    const result = await execa(
      "node",
      ["dist/cli/main.js", "--dry-run", "issues", "list"],
      { reject: false },
    );
    expect(result.exitCode).toBe(1);
    expect(result.stderr).not.toContain("unknown option");
    expect(result.stdout).toBe("");
  });

  it("--debug is accepted without 'unknown option' error (R-06)", async () => {
    const result = await execa(
      "node",
      ["dist/cli/main.js", "--debug", "issues", "list"],
      { reject: false },
    );
    expect(result.exitCode).toBe(1);
    expect(result.stderr).not.toContain("unknown option");
    expect(result.stdout).toBe("");
  });

  it("error output never appears on stdout (R-03 / contract)", async () => {
    const result = await execa("node", ["dist/cli/main.js", "issues", "list"], {
      reject: false,
    });
    expect(result.exitCode).toBe(1);
    expect(result.stdout).toBe("");
    expect(result.stderr).toContain("error [");
  });
});
