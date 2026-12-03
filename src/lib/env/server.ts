import "server-only";

import { z } from "zod";

import {
  resolveAppRuntime,
  supabaseAnonKey,
  supabaseServiceRoleKey,
  supabaseUrl,
} from "@/lib/env/supabase";

function optional(value: string | undefined) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

const sharedEnvSchema = z.object({
  APP_RUNTIME: z.enum(["memory", "real"]).default("memory"),
  PLATFORM_VERCEL_TOKEN: z.string().optional(),
  PLATFORM_VERCEL_PROJECT_ID: z.string().optional(),
  PLATFORM_VERCEL_TEAM_ID: z.string().optional(),
  EDGE_CONFIG: z.string().optional(),
  EDGE_CONFIG_ID: z.string().optional(),
  CLOUDFLARE_API_TOKEN: z.string().optional(),
  CLOUDFLARE_ACCOUNT_ID: z.string().optional(),
  TURNSTILE_SECRET_KEY: z.string().optional(),
  TILOPAY_API_KEY: z.string().optional(),
  TILOPAY_API_USER: z.string().optional(),
  TILOPAY_API_PASSWORD: z.string().optional(),
  TILOPAY_MEETING_AMOUNT: z.string().optional(),
  TILOPAY_MEETING_CURRENCY: z.enum(["USD", "CRC"]).optional(),
  TILOPAY_WEBHOOK_SECRET: z.string().optional(),
  POLAR_ACCESS_TOKEN: z.string().optional(),
  POLAR_WEBHOOK_SECRET: z.string().optional(),
  POLAR_SERVER: z.enum(["sandbox", "production"]).default("sandbox"),
  POLAR_INITIAL_PRODUCT_ID: z.string().optional(),
  POLAR_MONTHLY_PRODUCT_ID: z.string().optional(),
  TENANT_DEV_ID: z.uuid().optional(),
  TENANT_DEV_HOSTNAME: z.string().optional(),
});

const realEnvSchema = sharedEnvSchema.extend({
  NEXT_PUBLIC_SUPABASE_URL: z.url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
});

const memoryEnvSchema = sharedEnvSchema.extend({
  NEXT_PUBLIC_SUPABASE_URL: z.url().optional(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().optional(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional(),
});

function envInput() {
  return {
    APP_RUNTIME: resolveAppRuntime(),
    NEXT_PUBLIC_SUPABASE_URL: optional(supabaseUrl()),
    NEXT_PUBLIC_SUPABASE_ANON_KEY: optional(supabaseAnonKey()),
    SUPABASE_SERVICE_ROLE_KEY: optional(supabaseServiceRoleKey()),
    PLATFORM_VERCEL_TOKEN: optional(
      process.env.PLATFORM_VERCEL_TOKEN || process.env.VERCEL_API_TOKEN,
    ),
    PLATFORM_VERCEL_PROJECT_ID: optional(
      process.env.PLATFORM_VERCEL_PROJECT_ID || process.env.VERCEL_PROJECT_ID,
    ),
    PLATFORM_VERCEL_TEAM_ID: optional(
      process.env.PLATFORM_VERCEL_TEAM_ID || process.env.VERCEL_TEAM_ID || process.env.VERCEL_ORG_ID,
    ),
    EDGE_CONFIG: optional(process.env.EDGE_CONFIG),
    EDGE_CONFIG_ID: optional(process.env.EDGE_CONFIG_ID),
    CLOUDFLARE_API_TOKEN: optional(process.env.CLOUDFLARE_API_TOKEN),
    CLOUDFLARE_ACCOUNT_ID: optional(process.env.CLOUDFLARE_ACCOUNT_ID),
    TURNSTILE_SECRET_KEY: optional(process.env.TURNSTILE_SECRET_KEY),
    TILOPAY_API_KEY: optional(process.env.TILOPAY_API_KEY),
    TILOPAY_API_USER: optional(process.env.TILOPAY_API_USER),
    TILOPAY_API_PASSWORD: optional(process.env.TILOPAY_API_PASSWORD),
    TILOPAY_MEETING_AMOUNT: optional(process.env.TILOPAY_MEETING_AMOUNT),
    TILOPAY_MEETING_CURRENCY: optional(
      process.env.TILOPAY_MEETING_CURRENCY?.toUpperCase(),
    ),
    TILOPAY_WEBHOOK_SECRET: optional(process.env.TILOPAY_WEBHOOK_SECRET),
    POLAR_ACCESS_TOKEN: optional(process.env.POLAR_ACCESS_TOKEN),
    POLAR_WEBHOOK_SECRET: optional(process.env.POLAR_WEBHOOK_SECRET),
    POLAR_SERVER:
      process.env.POLAR_SERVER === "production" ? "production" : "sandbox",
    POLAR_INITIAL_PRODUCT_ID: optional(process.env.POLAR_INITIAL_PRODUCT_ID),
    POLAR_MONTHLY_PRODUCT_ID: optional(process.env.POLAR_MONTHLY_PRODUCT_ID),
    TENANT_DEV_ID: optional(process.env.TENANT_DEV_ID),
    TENANT_DEV_HOSTNAME: optional(process.env.TENANT_DEV_HOSTNAME),
  };
}

export function getServerEnv() {
  if (resolveAppRuntime() === "real") {
    return realEnvSchema.parse(envInput());
  }

  return memoryEnvSchema.parse(envInput());
}
