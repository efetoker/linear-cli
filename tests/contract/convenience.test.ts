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

// ─── issues assign ──────────────────────────────────────────────────────────

describe("issues assign", () => {
  it("--help exits 0 and shows --issue-id and --user flags", async () => {
    const result = await run(["issues", "assign", "--help"]);
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("--issue-id");
    expect(result.stdout).toContain("--user");
  });

  it("without issue id exits 1 with VALIDATION_ERROR", async () => {
    const result = await run(["issues", "assign"]);
    expect(result.exitCode).toBe(1);
    expect(result.stderr).toContain("VALIDATION_ERROR");
    expect(result.stderr).toContain("identifier required");
    expect(result.stdout).toBe("");
  });

  it("with issue id but without user exits 1 with VALIDATION_ERROR", async () => {
    const result = await run(["issues", "assign", "ENG-123"]);
    expect(result.exitCode).toBe(1);
    expect(result.stderr).toContain("VALIDATION_ERROR");
    expect(result.stderr).toContain("user");
    expect(result.stdout).toBe("");
  });

  it("with issue id and user but no API key exits 1 with AUTH_ERROR", async () => {
    const result = await run(["issues", "assign", "ENG-123", "jane@co.com"]);
    expect(result.exitCode).toBe(1);
    expect(result.stderr).toContain("AUTH_ERROR");
    expect(result.stdout).toBe("");
  });
});

// ─── issues state ───────────────────────────────────────────────────────────

describe("issues state", () => {
  it("--help exits 0 and shows --issue-id and --state-name flags", async () => {
    const result = await run(["issues", "state", "--help"]);
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("--issue-id");
    expect(result.stdout).toContain("--state-name");
  });

  it("without issue id exits 1 with VALIDATION_ERROR", async () => {
    const result = await run(["issues", "state"]);
    expect(result.exitCode).toBe(1);
    expect(result.stderr).toContain("VALIDATION_ERROR");
    expect(result.stderr).toContain("identifier required");
    expect(result.stdout).toBe("");
  });

  it("with issue id but without state name exits 1 with VALIDATION_ERROR", async () => {
    const result = await run(["issues", "state", "ENG-123"]);
    expect(result.exitCode).toBe(1);
    expect(result.stderr).toContain("VALIDATION_ERROR");
    expect(result.stderr).toContain("state name required");
    expect(result.stdout).toBe("");
  });

  it("with issue id and state name but no API key exits 1 with AUTH_ERROR", async () => {
    const result = await run(["issues", "state", "ENG-123", "Done"]);
    expect(result.exitCode).toBe(1);
    expect(result.stderr).toContain("AUTH_ERROR");
    expect(result.stdout).toBe("");
  });
});

// ─── issues delete ──────────────────────────────────────────────────────────

describe("issues delete", () => {
  it("--help exits 0 and shows --yes flag", async () => {
    const result = await run(["issues", "delete", "--help"]);
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("--yes");
  });

  it("without issue id exits 1 with VALIDATION_ERROR", async () => {
    const result = await run(["issues", "delete"]);
    expect(result.exitCode).toBe(1);
    expect(result.stderr).toContain("VALIDATION_ERROR");
    expect(result.stderr).toContain("identifier required");
    expect(result.stdout).toBe("");
  });

  it("with issue id but no API key exits 1 with AUTH_ERROR", async () => {
    // In the non-TTY test environment, --yes is required to skip the confirmation prompt.
    const result = await run(["issues", "delete", "ENG-123", "--yes"]);
    expect(result.exitCode).toBe(1);
    expect(result.stderr).toContain("AUTH_ERROR");
    expect(result.stdout).toBe("");
  });

  it("with issue id without --yes in non-interactive mode exits 1 with VALIDATION_ERROR", async () => {
    const result = await run(["issues", "delete", "ENG-123"]);
    expect(result.exitCode).toBe(1);
    expect(result.stderr).toContain("VALIDATION_ERROR");
    expect(result.stderr).toContain("confirmation required");
    expect(result.stdout).toBe("");
  });
});

// ─── comments reply ────────────────────────────────────────────────────────

describe("comments reply", () => {
  it("--help exits 0 and shows --comment-id, --body, --body-file flags", async () => {
    const result = await run(["comments", "reply", "--help"]);
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("--comment-id");
    expect(result.stdout).toContain("--body");
    expect(result.stdout).toContain("--body-file");
  });

  it("without comment id exits 1 with VALIDATION_ERROR", async () => {
    const result = await run(["comments", "reply"]);
    expect(result.exitCode).toBe(1);
    expect(result.stderr).toContain("VALIDATION_ERROR");
    expect(result.stderr).toContain("comment UUID required");
    expect(result.stdout).toBe("");
  });

  it("with comment id but no API key exits 1 with AUTH_ERROR", async () => {
    // createClient() fires before replyToComment() in comments/index.ts, so auth fails first.
    const result = await run([
      "comments",
      "reply",
      "some-uuid",
      "--body",
      "hi",
    ]);
    expect(result.exitCode).toBe(1);
    expect(result.stderr).toContain("AUTH_ERROR");
    expect(result.stdout).toBe("");
  });
});

// ─── users me ──────────────────────────────────────────────────────────────

describe("users me", () => {
  it("--help exits 0", async () => {
    const result = await run(["users", "me", "--help"]);
    expect(result.exitCode).toBe(0);
  });

  it("without API key exits 1 with AUTH_ERROR", async () => {
    const result = await run(["users", "me"]);
    expect(result.exitCode).toBe(1);
    expect(result.stderr).toContain("AUTH_ERROR");
    expect(result.stdout).toBe("");
  });

  it("users --help shows me subcommand", async () => {
    const result = await run(["users", "--help"]);
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("me");
  });
});

// ─── teams get ─────────────────────────────────────────────────────────────

describe("teams get", () => {
  it("--help exits 0 and shows --team flag", async () => {
    const result = await run(["teams", "get", "--help"]);
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("--team");
  });

  it("without team name exits 1 with VALIDATION_ERROR", async () => {
    const result = await run(["teams", "get"]);
    expect(result.exitCode).toBe(1);
    expect(result.stderr).toContain("VALIDATION_ERROR");
    expect(result.stderr).toContain("team name or key required");
    expect(result.stdout).toBe("");
  });

  it("with team name but no API key exits 1 with AUTH_ERROR", async () => {
    const result = await run(["teams", "get", "Engineering"]);
    expect(result.exitCode).toBe(1);
    expect(result.stderr).toContain("AUTH_ERROR");
    expect(result.stdout).toBe("");
  });

  it("teams --help shows get subcommand", async () => {
    const result = await run(["teams", "--help"]);
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("get");
  });
});

// ─── repeatable label flags ─────────────────────────────────────────────────

describe("repeatable label flags", () => {
  it("issues create --help shows --label as repeatable", async () => {
    const result = await run(["issues", "create", "--help"]);
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("--label");
  });

  it("issues update --help shows --label", async () => {
    const result = await run(["issues", "update", "--help"]);
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("--label");
  });
});
