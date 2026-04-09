import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { emitSuccess } from "../../../src/infrastructure/output/success.js";

describe("emitSuccess", () => {
  let stdoutWrite: ReturnType<typeof vi.spyOn>;
  let stderrWrite: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    stdoutWrite = vi
      .spyOn(process.stdout, "write")
      .mockImplementation(() => true);
    stderrWrite = vi
      .spyOn(process.stderr, "write")
      .mockImplementation(() => true);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("writes compact JSON envelope to stdout", () => {
    emitSuccess({ value: 1 }, "test", {});
    expect(stdoutWrite).toHaveBeenCalledOnce();
    const output = stdoutWrite.mock.calls[0]?.[0] as string;
    const parsed = JSON.parse(output.trim()) as Record<string, unknown>;
    expect(parsed).toEqual({
      ok: true,
      data: { value: 1 },
      meta: { command: "test" },
    });
    // Compact: no newlines inside JSON
    expect(output.trim()).not.toContain("\n");
  });

  it("writes indented JSON when pretty:true", () => {
    emitSuccess({ value: 1 }, "test", { pretty: true });
    const output = stdoutWrite.mock.calls[0]?.[0] as string;
    // Indented JSON has newlines inside
    expect(output).toContain("\n  ");
    const parsed = JSON.parse(output.trim()) as Record<string, unknown>;
    expect(parsed).toEqual({
      ok: true,
      data: { value: 1 },
      meta: { command: "test" },
    });
  });

  it("never writes to stderr", () => {
    emitSuccess({ ok: true }, "cmd", {});
    expect(stderrWrite).not.toHaveBeenCalled();
  });
});
