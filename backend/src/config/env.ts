import fs from "node:fs";
import path from "node:path";
import dotenv from "dotenv";
import { z } from "zod";

const normalizeOrigin = (origin: string): string | null => {
  try {
    return new URL(origin.trim()).origin;
  } catch {
    return null;
  }
};

const wildcardOriginToRegex = (pattern: string): RegExp => {
  const normalizedPattern = pattern.trim().replace(/\/+$/, "");
  const escaped = normalizedPattern.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\\\*/g, "[^./]+?");

  return new RegExp(`^${escaped}$`, "i");
};

const envPath = path.resolve(process.cwd(), ".env");
const envExamplePath = path.resolve(process.cwd(), ".env.example");

if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath });
}

if (fs.existsSync(envExamplePath)) {
  // Fallback defaults for local setup; existing .env values remain untouched.
  dotenv.config({ path: envExamplePath, override: false });
}

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().default(4000),
  FRONTEND_ORIGIN: z.string().default("http://localhost:8080"),
  SUPABASE_URL: z.string().url(),
  SUPABASE_ANON_KEY: z.string().min(1),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  PAYSTACK_SECRET_KEY: z.string().min(1),
  PAYSTACK_WEBHOOK_SECRET: z.string().min(1).optional(),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error("Invalid backend environment variables", parsedEnv.error.flatten().fieldErrors);
  throw new Error("Invalid backend environment variables");
}

const frontendOriginEntries = parsedEnv.data.FRONTEND_ORIGIN.split(",")
  .map((origin) => origin.trim())
  .filter((origin) => origin.length > 0);

const frontendOrigins: string[] = [];
const frontendOriginPatterns: RegExp[] = [];

for (const originEntry of frontendOriginEntries) {
  const withoutTrailingSlash = originEntry.replace(/\/+$/, "");

  if (withoutTrailingSlash.includes("*")) {
    frontendOriginPatterns.push(wildcardOriginToRegex(withoutTrailingSlash));
    continue;
  }

  const normalized = normalizeOrigin(withoutTrailingSlash);

  if (!normalized) {
    throw new Error(`Invalid FRONTEND_ORIGIN entry: ${originEntry}`);
  }

  frontendOrigins.push(normalized);
}

if (frontendOrigins.length === 0 && frontendOriginPatterns.length === 0) {
  throw new Error("FRONTEND_ORIGIN must contain at least one valid origin");
}

export const env = {
  ...parsedEnv.data,
  PAYSTACK_SECRET_KEY: parsedEnv.data.PAYSTACK_SECRET_KEY,
  PAYSTACK_WEBHOOK_SECRET: parsedEnv.data.PAYSTACK_WEBHOOK_SECRET,
  FRONTEND_ORIGINS: frontendOrigins,
  FRONTEND_ORIGIN_PATTERNS: frontendOriginPatterns,
};
