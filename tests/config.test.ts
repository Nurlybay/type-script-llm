import { describe, expect, it } from "vitest";

import { ConfigError, loadConfig } from "../src/config.ts";

const validEnv = { DATABASE_URL: "postgres://user:pass@localhost:5432/retail" };

describe("loadConfig", () => {
  it("applies defaults when only required vars are set", () => {
    const config = loadConfig(validEnv);

    expect(config).toEqual({
      DATABASE_URL: "postgres://user:pass@localhost:5432/retail",
      LLM_BASE_URL: "http://localhost:11434/v1",
      LLM_MODEL: "qwen3:8b",
      MAX_AGENT_STEPS: 8,
      LOG_LEVEL: "info",
    });
  });

  it("coerces numeric strings from env", () => {
    const config = loadConfig({ ...validEnv, MAX_AGENT_STEPS: "12" });

    expect(config.MAX_AGENT_STEPS).toBe(12);
  });

  it("throws ConfigError naming the missing variable", () => {
    expect(() => loadConfig({})).toThrow(ConfigError);
    expect(() => loadConfig({})).toThrow(/DATABASE_URL/);
  });

  it.each([
    ["out of range", { MAX_AGENT_STEPS: "50" }],
    ["not an integer", { MAX_AGENT_STEPS: "2.5" }],
    ["not a number", { MAX_AGENT_STEPS: "many" }],
    ["unknown log level", { LOG_LEVEL: "verbose" }],
    ["invalid URL", { LLM_BASE_URL: "not-a-url" }],
    ["empty model name", { LLM_MODEL: "" }],
  ])("rejects %s", (_case, overrides) => {
    expect(() => loadConfig({ ...validEnv, ...overrides })).toThrow(ConfigError);
  });
});
