import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

import { unauthorized, validationError } from "@/domain/errors";

export type PanelRole = "platform" | "dj";

export type PanelAccount = {
  email: string;
  name: string;
  role: PanelRole;
  slug?: string;
  passwordHash: string;
  passwordSetAt: string | null;
};

export type PanelSessionRecord = {
  tokenHash: string;
  email: string;
  expiresAt: string;
};

export type PanelPublicUser = {
  email: string;
  name: string;
  role: PanelRole;
  slug?: string;
};

export const PLATFORM_EMAIL = "hola@gigblade.com";
export const PLATFORM_NAME = "Kirian";
export const PANEL_SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";

// Parámetros actuales de scrypt para hashes nuevos.
const SCRYPT_N = 32768;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const SCRYPT_MAXMEM = 64 * 1024 * 1024;
const SCRYPT_KEYLEN = 32;
// Límites defensivos al leer parámetros de un hash almacenado: un valor
// absurdo en la base no debe bloquear el event loop ni agotar memoria.
const SCRYPT_MAX_N = 1 << 17;
const SCRYPT_MAX_R = 8;
const SCRYPT_MAX_P = 4;

// Parámetros con los que se crearon los hashes legados (`salt:hash`).
const LEGACY_SCRYPT_N = 16384;
const LEGACY_SCRYPT_R = 8;
const LEGACY_SCRYPT_P = 1;

export function normalizePanelEmail(value: string): string {
  return value.trim().toLowerCase();
}

export function assertPanelEmail(value: string): string {
  const email = normalizePanelEmail(value);
  if (!email || email.length > 254 || !EMAIL_PATTERN.test(email)) {
    throw validationError("Escribí un correo válido.");
  }
  return email;
}

// Mínimo 8 a propósito: también valida el login, así que subirlo dejaría
// afuera a usuarios con contraseñas cortas ya existentes.
export function assertPanelPassword(value: string): string {
  if (typeof value !== "string" || value.length < 8 || value.length > 128) {
    throw validationError("La contraseña no es válida.");
  }
  return value;
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, SCRYPT_KEYLEN, {
    N: SCRYPT_N,
    r: SCRYPT_R,
    p: SCRYPT_P,
    maxmem: SCRYPT_MAXMEM,
  }).toString("hex");
  return `scrypt$${SCRYPT_N}$${SCRYPT_R}$${SCRYPT_P}$${salt}$${hash}`;
}

function parseStoredHash(stored: string): {
  salt: string;
  hash: string;
  N: number;
  r: number;
  p: number;
  maxmem?: number;
} | null {
  if (stored.startsWith("scrypt$")) {
    const parts = stored.split("$");
    if (parts.length !== 6) return null;
    const [, nRaw, rRaw, pRaw, salt, hash] = parts;
    const N = Number(nRaw);
    const r = Number(rRaw);
    const p = Number(pRaw);
    const validParams =
      Number.isInteger(N) &&
      N > 1 &&
      (N & (N - 1)) === 0 &&
      N <= SCRYPT_MAX_N &&
      Number.isInteger(r) &&
      r >= 1 &&
      r <= SCRYPT_MAX_R &&
      Number.isInteger(p) &&
      p >= 1 &&
      p <= SCRYPT_MAX_P;
    if (!salt || !hash || !validParams) {
      return null;
    }
    // 128 * N * r es el mínimo de scrypt; dejamos margen para el resto.
    const maxmem = Math.max(SCRYPT_MAXMEM, 128 * N * r + 32 * 1024 * 1024);
    return { salt, hash, N, r, p, maxmem };
  }

  // Formato legado `salt:hash` con los defaults viejos de scrypt.
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return null;
  return { salt, hash, N: LEGACY_SCRYPT_N, r: LEGACY_SCRYPT_R, p: LEGACY_SCRYPT_P };
}

export function verifyPassword(password: string, stored: string): boolean {
  const parsed = parseStoredHash(stored);
  if (!parsed) return false;
  const { salt, hash, N, r, p, maxmem } = parsed;
  const options: Parameters<typeof scryptSync>[3] = { N, r, p };
  if (maxmem !== undefined) options.maxmem = maxmem;
  const next = scryptSync(password, salt, SCRYPT_KEYLEN, options);
  const current = Buffer.from(hash, "hex");
  if (current.length !== next.length) return false;
  return timingSafeEqual(current, next);
}

export function generatePanelPassword(length = 16): string {
  const bytes = randomBytes(length);
  return Array.from(bytes, (byte) => PASSWORD_ALPHABET[byte % PASSWORD_ALPHABET.length]).join(
    "",
  );
}

export function createSessionToken(): string {
  return randomBytes(32).toString("hex");
}

export function hashSessionToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function publicPanelUser(account: PanelAccount): PanelPublicUser {
  return {
    email: account.email,
    name: account.name,
    role: account.role,
    ...(account.slug ? { slug: account.slug } : {}),
  };
}

export function sessionExpiry(at = new Date()): string {
  return new Date(at.getTime() + PANEL_SESSION_TTL_MS).toISOString();
}

export function isSessionExpired(record: PanelSessionRecord, at = new Date()): boolean {
  return Date.parse(record.expiresAt) <= at.getTime();
}

export function requirePlatform(
  user: PanelPublicUser,
  message = "Solo la plataforma puede generar contraseñas.",
): PanelPublicUser {
  if (user.role !== "platform") {
    throw unauthorized(message);
  }
  return user;
}
