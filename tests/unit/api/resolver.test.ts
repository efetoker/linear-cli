import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  resolveIssueId,
  resolveLabel,
  resolveState,
  resolveTeam,
  resolveUser,
} from "../../../src/infrastructure/api/resolver.js";

// ─── Helpers ────────────────────────────────────────────────────────────────

function mockTeamsClient(
  nodes: Array<{ id: string; name: string; key: string }>,
  stateNodes: Array<{ id: string; name: string }> = [],
) {
  const statesConn = { nodes: stateNodes };
  const teamObj = {
    states: vi.fn().mockResolvedValue(statesConn),
  };
  return {
    teams: vi.fn().mockResolvedValue({ nodes }),
    team: vi.fn().mockResolvedValue(teamObj),
  };
}

function mockUsersClient(
  nodes: Array<{ id: string; name: string; email: string }>,
) {
  return {
    users: vi.fn().mockResolvedValue({ nodes }),
  };
}

function mockLabelsClient(nodes: Array<{ id: string; name: string }>) {
  return {
    issueLabels: vi.fn().mockResolvedValue({ nodes }),
  };
}

function mockIssueClient(issue: object | null, throws = false) {
  const issueFn = throws
    ? vi.fn().mockRejectedValue(new Error("not found"))
    : vi.fn().mockResolvedValue(issue);
  return { issue: issueFn };
}

// ─── Spy helpers ─────────────────────────────────────────────────────────────

let stderrWrite: ReturnType<typeof vi.spyOn>;
let processExit: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  stderrWrite = vi
    .spyOn(process.stderr, "write")
    .mockImplementation(() => true);
  processExit = vi
    .spyOn(process, "exit")
    .mockImplementation((_code?: number) => {
      throw new Error("process.exit called");
    }) as ReturnType<typeof vi.spyOn>;
});

afterEach(() => {
  vi.restoreAllMocks();
});

// ─── resolveTeam ─────────────────────────────────────────────────────────────

describe("resolveTeam", () => {
  it("returns team matching by name (case-insensitive)", async () => {
    const client = mockTeamsClient([
      { id: "t1", name: "Engineering", key: "ENG" },
    ]);
    const result = await resolveTeam(client as any, "engineering");
    expect(result.id).toBe("t1");
  });

  it("returns team matching by key (case-insensitive)", async () => {
    const client = mockTeamsClient([
      { id: "t1", name: "Engineering", key: "ENG" },
    ]);
    const result = await resolveTeam(client as any, "eng");
    expect(result.id).toBe("t1");
  });

  it("emits NOT_FOUND when no team matches", async () => {
    const client = mockTeamsClient([
      { id: "t1", name: "Engineering", key: "ENG" },
    ]);
    await expect(resolveTeam(client as any, "Sales")).rejects.toThrow(
      "process.exit called",
    );
    expect(processExit).toHaveBeenCalledWith(1);
    const output = stderrWrite.mock.calls[0]?.[0] as string;
    expect(output).toContain("NOT_FOUND");
  });

  it("emits AMBIGUOUS_MATCH when multiple teams share the same name", async () => {
    const client = mockTeamsClient([
      { id: "t1", name: "Engineering", key: "ENG" },
      { id: "t2", name: "Engineering", key: "ENG2" },
    ]);
    await expect(resolveTeam(client as any, "engineering")).rejects.toThrow(
      "process.exit called",
    );
    expect(processExit).toHaveBeenCalledWith(1);
    const output = stderrWrite.mock.calls[0]?.[0] as string;
    expect(output).toContain("AMBIGUOUS_MATCH");
    expect(output).toContain("Engineering");
  });
});

// ─── resolveUser ─────────────────────────────────────────────────────────────

describe("resolveUser", () => {
  it("returns user matching by email (case-insensitive)", async () => {
    const client = mockUsersClient([
      { id: "u1", name: "Alice", email: "alice@example.com" },
    ]);
    const result = await resolveUser(client as any, "ALICE@EXAMPLE.COM");
    expect(result.id).toBe("u1");
  });

  it("returns user matching by display name (case-insensitive)", async () => {
    const client = mockUsersClient([
      { id: "u1", name: "Alice Smith", email: "alice@example.com" },
    ]);
    const result = await resolveUser(client as any, "alice smith");
    expect(result.id).toBe("u1");
  });

  it("emits NOT_FOUND when no user matches", async () => {
    const client = mockUsersClient([
      { id: "u1", name: "Alice", email: "alice@example.com" },
    ]);
    await expect(resolveUser(client as any, "bob@example.com")).rejects.toThrow(
      "process.exit called",
    );
    expect(processExit).toHaveBeenCalledWith(1);
    const output = stderrWrite.mock.calls[0]?.[0] as string;
    expect(output).toContain("NOT_FOUND");
  });

  it("emits AMBIGUOUS_MATCH when multiple users share the same display name", async () => {
    const client = mockUsersClient([
      { id: "u1", name: "Alex", email: "alex1@example.com" },
      { id: "u2", name: "Alex", email: "alex2@example.com" },
    ]);
    await expect(resolveUser(client as any, "alex")).rejects.toThrow(
      "process.exit called",
    );
    expect(processExit).toHaveBeenCalledWith(1);
    const output = stderrWrite.mock.calls[0]?.[0] as string;
    expect(output).toContain("AMBIGUOUS_MATCH");
    expect(output).toContain("Alex");
  });
});

// ─── resolveState ────────────────────────────────────────────────────────────

describe("resolveState", () => {
  it("returns state matching by name within team scope", async () => {
    const client = mockTeamsClient(
      [{ id: "t1", name: "Eng", key: "ENG" }],
      [{ id: "s1", name: "In Progress" }],
    );
    const result = await resolveState(client as any, "in progress", "t1");
    expect(result.id).toBe("s1");
  });

  it("emits NOT_FOUND when state name not in team", async () => {
    const client = mockTeamsClient(
      [{ id: "t1", name: "Eng", key: "ENG" }],
      [{ id: "s1", name: "Todo" }],
    );
    await expect(resolveState(client as any, "Done", "t1")).rejects.toThrow(
      "process.exit called",
    );
    expect(processExit).toHaveBeenCalledWith(1);
    const output = stderrWrite.mock.calls[0]?.[0] as string;
    expect(output).toContain("NOT_FOUND");
  });

  it("emits AMBIGUOUS_MATCH when two states share the same name in team", async () => {
    const client = mockTeamsClient(
      [{ id: "t1", name: "Eng", key: "ENG" }],
      [
        { id: "s1", name: "In Progress" },
        { id: "s2", name: "In Progress" },
      ],
    );
    await expect(
      resolveState(client as any, "in progress", "t1"),
    ).rejects.toThrow("process.exit called");
    expect(processExit).toHaveBeenCalledWith(1);
    const output = stderrWrite.mock.calls[0]?.[0] as string;
    expect(output).toContain("AMBIGUOUS_MATCH");
  });
});

// ─── resolveLabel ────────────────────────────────────────────────────────────

describe("resolveLabel", () => {
  it("returns label matching by name", async () => {
    const client = mockLabelsClient([{ id: "l1", name: "bug" }]);
    const result = await resolveLabel(client as any, "Bug");
    expect(result.id).toBe("l1");
  });

  it("emits NOT_FOUND when label not found", async () => {
    const client = mockLabelsClient([{ id: "l1", name: "bug" }]);
    await expect(resolveLabel(client as any, "enhancement")).rejects.toThrow(
      "process.exit called",
    );
    expect(processExit).toHaveBeenCalledWith(1);
    const output = stderrWrite.mock.calls[0]?.[0] as string;
    expect(output).toContain("NOT_FOUND");
  });

  it("emits AMBIGUOUS_MATCH when multiple labels share the same name", async () => {
    const client = mockLabelsClient([
      { id: "l1", name: "bug" },
      { id: "l2", name: "bug" },
    ]);
    await expect(resolveLabel(client as any, "bug")).rejects.toThrow(
      "process.exit called",
    );
    expect(processExit).toHaveBeenCalledWith(1);
    const output = stderrWrite.mock.calls[0]?.[0] as string;
    expect(output).toContain("AMBIGUOUS_MATCH");
  });
});

// ─── resolveIssueId ──────────────────────────────────────────────────────────

describe("resolveIssueId", () => {
  it("returns issue when SDK resolves it", async () => {
    const issue = { id: "i1", identifier: "ENG-1", title: "Fix bug" };
    const client = mockIssueClient(issue);
    const result = await resolveIssueId(client as any, "ENG-1");
    expect(result.id).toBe("i1");
  });

  it("emits NOT_FOUND when SDK throws", async () => {
    const client = mockIssueClient(null, true);
    await expect(resolveIssueId(client as any, "ENG-999")).rejects.toThrow(
      "process.exit called",
    );
    expect(processExit).toHaveBeenCalledWith(1);
    const output = stderrWrite.mock.calls[0]?.[0] as string;
    expect(output).toContain("NOT_FOUND");
  });
});
