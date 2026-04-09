import { existsSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execa } from "execa";
import { beforeAll, describe, expect, it } from "vitest";

let tempHome: string;

beforeAll(async () => {
  if (!existsSync("dist/cli/main.js")) {
    await execa("npm", ["run", "build"]);
  }
  tempHome = mkdtempSync(join(tmpdir(), "linear-cli-test-"));
}, 30_000);

function run(args: string[]) {
  return execa("node", ["dist/cli/main.js", ...args], {
    reject: false,
    env: { ...process.env, HOME: tempHome },
  });
}

// ─── issues (top-level) ──────────────────────────────────────────────────────

describe("issues (top-level)", () => {
  it("linear issues shows help and exits 0", async () => {
    const result = await run(["issues", "--help"]);
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("issues");
  });
});

// ─── issues list ─────────────────────────────────────────────────────────────

describe("issues list", () => {
  it("--help exits 0 and shows filter flags", async () => {
    const result = await run(["issues", "list", "--help"]);
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("--team");
    expect(result.stdout).toContain("--state");
    expect(result.stdout).toContain("--limit");
    expect(result.stdout).toContain("--after");
  });

  it("without API key exits 1 with AUTH_ERROR", async () => {
    const result = await run(["issues", "list"]);
    expect(result.exitCode).toBe(1);
    expect(result.stderr).toContain("AUTH_ERROR");
    expect(result.stdout).toBe("");
  });
});

// ─── issues get ──────────────────────────────────────────────────────────────

describe("issues get", () => {
  it("--help exits 0 and shows --issue-id flag", async () => {
    const result = await run(["issues", "get", "--help"]);
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("--issue-id");
  });

  it("with identifier but no API key exits 1 with AUTH_ERROR", async () => {
    const result = await run(["issues", "get", "ENG-123"]);
    expect(result.exitCode).toBe(1);
    expect(result.stderr).toContain("AUTH_ERROR");
    expect(result.stdout).toBe("");
  });

  it("without identifier exits 1 with VALIDATION_ERROR", async () => {
    const result = await run(["issues", "get"]);
    expect(result.exitCode).toBe(1);
    expect(result.stderr).toContain("VALIDATION_ERROR");
    expect(result.stderr).toContain("identifier required");
    expect(result.stdout).toBe("");
  });
});

// ─── issues search ───────────────────────────────────────────────────────────

describe("issues search", () => {
  it("without query exits 1 with VALIDATION_ERROR", async () => {
    const result = await run(["issues", "search"]);
    expect(result.exitCode).toBe(1);
    expect(result.stderr).toContain("VALIDATION_ERROR");
    expect(result.stderr).toContain("query required");
    expect(result.stdout).toBe("");
  });
});

// ─── issues create ───────────────────────────────────────────────────────────

describe("issues create", () => {
  it("--help exits 0 and shows required flags", async () => {
    const result = await run(["issues", "create", "--help"]);
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("--title");
    expect(result.stdout).toContain("--team");
    expect(result.stdout).toContain("--assignee");
  });

  it("with title and team but no API key exits 1 with AUTH_ERROR", async () => {
    const result = await run([
      "issues",
      "create",
      "--team",
      "ENG",
      "--title",
      "Bug",
    ]);
    expect(result.exitCode).toBe(1);
    expect(result.stderr).toContain("AUTH_ERROR");
    expect(result.stdout).toBe("");
  });

  it("--dry-run with title and team but no API key exits 1 with AUTH_ERROR", async () => {
    const result = await run([
      "--dry-run",
      "issues",
      "create",
      "--team",
      "ENG",
      "--title",
      "Bug",
    ]);
    expect(result.exitCode).toBe(1);
    expect(result.stderr).toContain("AUTH_ERROR");
    expect(result.stdout).toBe("");
  });
});

// ─── issues update ───────────────────────────────────────────────────────────

describe("issues update", () => {
  it("with issue id but no update fields exits 1 (AUTH_ERROR without API key)", async () => {
    // createClient() is called before updateIssue() in the action handler,
    // so AUTH_ERROR is emitted before the VALIDATION_ERROR can be reached.
    // VALIDATION_ERROR for missing fields is tested at the handler unit level.
    const result = await run(["issues", "update", "ENG-123"]);
    expect(result.exitCode).toBe(1);
    expect(result.stderr).toContain("AUTH_ERROR");
    expect(result.stdout).toBe("");
  });
});
