import { describe, expect, it } from "vitest";
import { configSchema } from "../../../src/infrastructure/config/schema.js";

describe("configSchema", () => {
  it("accepts empty object — all fields optional (R-24)", () => {
    expect(() => configSchema.parse({})).not.toThrow();
  });

  it("accepts valid apiKey string", () => {
    const result = configSchema.parse({ apiKey: "lin_api_abc123" });
    expect(result.apiKey).toBe("lin_api_abc123");
  });

  it("rejects non-string apiKey", () => {
    expect(() => configSchema.parse({ apiKey: 12345 })).toThrow();
  });

  it("rejects unknown fields (no hidden schema extension — R-24)", () => {
    // configSchema must use .strict() to reject unknown keys
    expect(() => configSchema.parse({ unknownField: true })).toThrow();
  });
});
