import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { emitError } from "../../../src/infrastructure/output/error.js";

describe("emitError", () => {
  let stderrWrite: ReturnType<typeof vi.spyOn>;
  let stdoutWrite: ReturnType<typeof vi.spyOn>;
  let processExit: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    stderrWrite = vi
      .spyOn(process.stderr, "write")
      .mockImplementation(() => true);
    stdoutWrite = vi
      .spyOn(process.stdout, "write")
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

  it("writes error message to stderr", () => {
    expect(() => emitError("VALIDATION_ERROR", "bad input")).toThrow(
      "process.exit called",
    );
    expect(stderrWrite).toHaveBeenCalledOnce();
    const output = stderrWrite.mock.calls[0]?.[0] as string;
    expect(output).toBe("error [VALIDATION_ERROR]: bad input\n");
  });

  it("never writes to stdout", () => {
    expect(() => emitError("API_ERROR", "network failed")).toThrow();
    expect(stdoutWrite).not.toHaveBeenCalled();
  });

  it("calls process.exit", () => {
    expect(() => emitError("NOT_FOUND", "item missing")).toThrow(
      "process.exit called",
    );
    expect(processExit).toHaveBeenCalledWith(1);
  });
});
