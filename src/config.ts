import { z } from "zod";

/**
 * Runtime configuration, read from environment variables.
 * Fail fast: an invalid config should crash on startup, not on the first request.
 */
export const ConfigSchema = z.object({
  DATABASE_URL: z.url(),
  LLM_BASE_URL: z.url().default("http://localhost:11434/v1"),
  LLM_MODEL: z.string().min(1).default("qwen3:8b"),
  // Env values are always strings, so numbers need coercion ("8" -> 8)
  MAX_AGENT_STEPS: z.coerce.number().int().min(1).max(20).default(8),
  LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
});

export type Config = z.infer<typeof ConfigSchema>;

export class ConfigError extends Error {
  override name = "ConfigError";
}

/**
 * Parse and validate config. Takes `env` as a parameter (instead of reading
 * `process.env` directly) so tests can pass any object — dependency injection.
 */
export function loadConfig(env: Record<string, string | undefined> = process.env): Config {
  const result = ConfigSchema.safeParse(env);
  if (!result.success) {
    throw new ConfigError(`Invalid configuration:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}
