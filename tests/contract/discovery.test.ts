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

// ─── teams ───────────────────────────────────────────────────────────────────

describe("teams", () => {
  it("linear teams --help exits 0 and shows list subcommand", async () => {
    const result = await run(["teams", "--help"]);
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("list");
  });

  it("linear teams list --help exits 0", async () => {
    const result = await run(["teams", "list", "--help"]);
    expect(result.exitCode).toBe(0);
  });

  it("linear teams list without API key exits 1 with AUTH_ERROR", async () => {
    const result = await run(["teams", "list"]);
    expect(result.exitCode).toBe(1);
    expect(result.stderr).toContain("AUTH_ERROR");
    expect(result.stdout).toBe("");
  });
});

// ─── users ───────────────────────────────────────────────────────────────────

describe("users", () => {
  it("linear users --help exits 0 and shows list subcommand", async () => {
    const result = await run(["users", "--help"]);
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("list");
  });

  it("linear users list --help exits 0", async () => {
    const result = await run(["users", "list", "--help"]);
    expect(result.exitCode).toBe(0);
  });

  it("linear users list without API key exits 1 with AUTH_ERROR", async () => {
    const result = await run(["users", "list"]);
    expect(result.exitCode).toBe(1);
    expect(result.stderr).toContain("AUTH_ERROR");
    expect(result.stdout).toBe("");
  });
});

// ─── labels ──────────────────────────────────────────────────────────────────

describe("labels", () => {
  it("linear labels --help exits 0 and shows list subcommand", async () => {
    const result = await run(["labels", "--help"]);
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("list");
  });

  it("linear labels list --help exits 0 and shows --team flag", async () => {
    const result = await run(["labels", "list", "--help"]);
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("--team");
  });

  it("linear labels list without API key exits 1 with AUTH_ERROR", async () => {
    const result = await run(["labels", "list"]);
    expect(result.exitCode).toBe(1);
    expect(result.stderr).toContain("AUTH_ERROR");
    expect(result.stdout).toBe("");
  });
});

// ─── states ──────────────────────────────────────────────────────────────────

describe("states", () => {
  it("linear states --help exits 0 and shows list subcommand", async () => {
    const result = await run(["states", "--help"]);
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("list");
  });

  it("linear states list --help exits 0 and shows --team flag", async () => {
    const result = await run(["states", "list", "--help"]);
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("--team");
  });

  it("linear states list without API key exits 1 with AUTH_ERROR", async () => {
    const result = await run(["states", "list"]);
    expect(result.exitCode).toBe(1);
    expect(result.stderr).toContain("AUTH_ERROR");
    expect(result.stdout).toBe("");
  });
});

// ─── projects ────────────────────────────────────────────────────────────────

describe("projects", () => {
  it("linear projects --help exits 0 and shows list and get subcommands", async () => {
    const result = await run(["projects", "--help"]);
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("list");
    expect(result.stdout).toContain("get");
  });

  it("linear projects list without API key exits 1 with AUTH_ERROR", async () => {
    const result = await run(["projects", "list"]);
    expect(result.exitCode).toBe(1);
    expect(result.stderr).toContain("AUTH_ERROR");
    expect(result.stdout).toBe("");
  });

  it("linear projects get without args exits 1 with VALIDATION_ERROR", async () => {
    // Validation (missing project arg) fires before createClient() in projects/index.ts,
    // so VALIDATION_ERROR is emitted before any auth check can occur.
    const result = await run(["projects", "get"]);
    expect(result.exitCode).toBe(1);
    expect(result.stderr).toContain("VALIDATION_ERROR");
    expect(result.stdout).toBe("");
  });

  it("linear projects get with name but no API key exits 1 with AUTH_ERROR", async () => {
    const result = await run(["projects", "get", "Q4 Roadmap"]);
    expect(result.exitCode).toBe(1);
    expect(result.stderr).toContain("AUTH_ERROR");
    expect(result.stdout).toBe("");
  });
});
