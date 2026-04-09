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

// ─── comments (top-level) ────────────────────────────────────────────────────

describe("comments (top-level)", () => {
  it("linear comments shows help and exits 0", async () => {
    const result = await run(["comments", "--help"]);
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("list");
    expect(result.stdout).toContain("add");
  });
});

// ─── comments list ───────────────────────────────────────────────────────────

describe("comments list", () => {
  it("--help exits 0 and shows --issue-id and --limit flags", async () => {
    const result = await run(["comments", "list", "--help"]);
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("--issue-id");
    expect(result.stdout).toContain("--limit");
  });

  it("without issue id exits 1 with VALIDATION_ERROR", async () => {
    const result = await run(["comments", "list"]);
    expect(result.exitCode).toBe(1);
    expect(result.stderr).toContain("VALIDATION_ERROR");
    expect(result.stderr).toContain("identifier required");
    expect(result.stdout).toBe("");
  });

  it("with issue id but no API key exits 1 with AUTH_ERROR", async () => {
    const result = await run(["comments", "list", "ENG-123"]);
    expect(result.exitCode).toBe(1);
    expect(result.stderr).toContain("AUTH_ERROR");
    expect(result.stdout).toBe("");
  });
});

// ─── comments add ────────────────────────────────────────────────────────────

describe("comments add", () => {
  it("--help exits 0 and shows --issue-id, --body, --body-file flags", async () => {
    const result = await run(["comments", "add", "--help"]);
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("--issue-id");
    expect(result.stdout).toContain("--body");
    expect(result.stdout).toContain("--body-file");
  });

  it("without issue id exits 1 with VALIDATION_ERROR", async () => {
    const result = await run(["comments", "add"]);
    expect(result.exitCode).toBe(1);
    expect(result.stderr).toContain("VALIDATION_ERROR");
    expect(result.stderr).toContain("identifier required");
    expect(result.stdout).toBe("");
  });

  it("with issue id but no body and no API key exits 1 with AUTH_ERROR", async () => {
    // createClient() is called before addComment's body validation in the action handler,
    // so AUTH_ERROR is emitted before the VALIDATION_ERROR can be reached.
    const result = await run(["comments", "add", "ENG-123"]);
    expect(result.exitCode).toBe(1);
    expect(result.stderr).toContain("AUTH_ERROR");
    expect(result.stdout).toBe("");
  });
});
