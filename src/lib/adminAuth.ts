import crypto from 'node:crypto';
import type { NextRequest } from 'next/server';
import { readServerStore, writeServerStore } from './serverStore';

type GlobalAuthRef = typeof globalThis & {
  __chopAdminSessionSecret?: string;
  __chopAdminAttempts?: Map<string, { count: number; resetAt: number }>;
};

const g = globalThis as GlobalAuthRef;

function getSessionSecret(): string {
  const fromEnv = process.env.ADMIN_SESSION_SECRET?.trim();
  if (fromEnv && fromEnv.length >= 16) return fromEnv;
  if (!g.__chopAdminSessionSecret) {
    g.__chopAdminSessionSecret = crypto.randomBytes(32).toString('hex');
  }
  return g.__chopAdminSessionSecret;
}

function getEnvPasscode(): string | null {
  const val = process.env.ADMIN_PASSCODE?.trim();
  return val && val.length > 0 ? val : null;
}

export function hashPasscodeScrypt(passcode: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPasscodeScrypt(passcode: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  const derived = crypto.scryptSync(passcode, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function verifyConstantTimeString(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export function getAuthStatus() {
  const envPasscode = getEnvPasscode();
  const store = readServerStore();
  const hasStoredHash = Boolean(store.passcodeHash);
  return {
    envManaged: Boolean(envPasscode),
    needsClaim: !envPasscode && !hasStoredHash,
    configured: Boolean(envPasscode || hasStoredHash),
  };
}

export function verifyAdminPasscode(submitted: string): boolean {
  const clean = submitted.trim();
  if (!clean) return false;

  const envPasscode = getEnvPasscode();
  if (envPasscode) {
    return verifyConstantTimeString(clean, envPasscode);
  }

  const store = readServerStore();
  if (!store.passcodeHash) {
    return false;
  }
  return verifyPasscodeScrypt(clean, store.passcodeHash);
}

export function claimInitialPasscode(
  newPasscode: string
): { ok: true } | { ok: false; error: string; status: number } {
  const clean = newPasscode.trim();
  if (clean.length < 4 || clean.length > 64) {
    return { ok: false, error: 'Passcode must be between 4 and 64 characters.', status: 400 };
  }
  if (getEnvPasscode()) {
    return {
      ok: false,
      error: 'Passcode is already managed via ADMIN_PASSCODE environment configuration.',
      status: 409,
    };
  }
  const store = readServerStore();
  if (store.passcodeHash) {
    return { ok: false, error: 'Admin passcode has already been claimed.', status: 409 };
  }
  const nextHash = hashPasscodeScrypt(clean);
  writeServerStore({ ...store, passcodeHash: nextHash }, false);
  return { ok: true };
}

export function rotateAdminPasscode(
  currentPasscode: string,
  newPasscode: string
): { ok: true } | { ok: false; error: string; status: number } {
  if (getEnvPasscode()) {
    return {
      ok: false,
      error:
        'Passcode is controlled by ADMIN_PASSCODE in your environment secrets. Remove or update ADMIN_PASSCODE there to rotate.',
      status: 400,
    };
  }
  if (!verifyAdminPasscode(currentPasscode)) {
    return { ok: false, error: 'Current passcode is incorrect.', status: 401 };
  }
  const cleanNew = newPasscode.trim();
  if (cleanNew.length < 4 || cleanNew.length > 64) {
    return { ok: false, error: 'New passcode must be between 4 and 64 characters.', status: 400 };
  }
  const store = readServerStore();
  writeServerStore({ ...store, passcodeHash: hashPasscodeScrypt(cleanNew) }, false);
  return { ok: true };
}

export function issueAdminBearerToken(): { token: string; expiresAt: number } {
  const now = Date.now();
  const expiresAt = now + 1000 * 60 * 60 * 12;
  const payload = Buffer.from(
    JSON.stringify({ sub: 'chop-admin', iat: now, exp: expiresAt })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payload)
    .digest('base64url');
  return { token: `${payload}.${sig}`, expiresAt };
}

export function verifyAdminBearerToken(token: string | null): boolean {
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  if (!payload || !sig) return false;

  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payload)
    .digest('base64url');

  const bufA = Buffer.from(sig);
  const bufB = Buffer.from(expectedSig);
  if (bufA.length !== bufB.length || !crypto.timingSafeEqual(bufA, bufB)) {
    return false;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      sub?: string;
      exp?: number;
    };
    return parsed.sub === 'chop-admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

export function extractBearerFromRequest(req: NextRequest): string | null {
  const header = req.headers.get('authorization');
  if (!header) return null;
  const match = /^Bearer\s+(.+)$/i.exec(header.trim());
  return match ? match[1].trim() : null;
}

export function checkLoginRateLimit(req: NextRequest): boolean {
  if (!g.__chopAdminAttempts) {
    g.__chopAdminAttempts = new Map();
  }
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  const now = Date.now();
  const entry = g.__chopAdminAttempts.get(ip);
  if (!entry || entry.resetAt < now) {
    return true;
  }
  return entry.count < 12;
}

export function recordFailedLoginAttempt(req: NextRequest): void {
  if (!g.__chopAdminAttempts) {
    g.__chopAdminAttempts = new Map();
  }
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  const now = Date.now();
  const entry = g.__chopAdminAttempts.get(ip);
  if (!entry || entry.resetAt < now) {
    g.__chopAdminAttempts.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
  } else {
    entry.count += 1;
  }
}

export function clearFailedLoginAttempts(req: NextRequest): void {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  g.__chopAdminAttempts?.delete(ip);
}
