import crypto from 'crypto';
import { cookies } from 'next/headers';
import { connection } from 'next/server';
import { query } from './db';

export const SESSION_COOKIE_NAME = 'aurelia_session';
const DEFAULT_TTL_SECONDS = 60 * 60 * 2; // 2 hours
const REMEMBER_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

const DEV_FALLBACK_SECRET = crypto.randomBytes(32).toString('hex');

function getSessionSecret() {
  const secret = process.env.SESSION_SECRET;
  if (secret && secret.length >= 16) {
    return secret;
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('SESSION_SECRET environment variable must be configured in production.');
  }
  return DEV_FALLBACK_SECRET;
}

const MAX_LOGIN_ATTEMPTS = 10;
const WINDOW_MINUTES = 15;

export async function checkLoginRateLimit(ip) {
  await query(
    `INSERT INTO login_rate_limits (ip, attempt_count, reset_at)
     VALUES (?, 1, DATE_ADD(NOW(), INTERVAL ? MINUTE))
     ON DUPLICATE KEY UPDATE
       attempt_count = IF(reset_at < NOW(), 1, attempt_count + 1),
       reset_at = IF(reset_at < NOW(), DATE_ADD(NOW(), INTERVAL ? MINUTE), reset_at)`,
    [ip, WINDOW_MINUTES, WINDOW_MINUTES]
  );

  const rows = await query(
    'SELECT attempt_count, TIMESTAMPDIFF(SECOND, NOW(), reset_at) AS retry_after FROM login_rate_limits WHERE ip = ?',
    [ip]
  );
  const row = rows[0];
  if (row && row.attempt_count > MAX_LOGIN_ATTEMPTS) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Number(row.retry_after || 60)),
    };
  }
  return { allowed: true };
}

export function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  const [salt, keyHex] = (storedHash || '').split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function createSessionToken({ customerId, email, rememberMe = false }) {
  const ttl = rememberMe ? REMEMBER_TTL_SECONDS : DEFAULT_TTL_SECONDS;
  const now = Math.floor(Date.now() / 1000);
  const payload = {
    jti: crypto.randomUUID(),
    customerId,
    email,
    iat: now,
    exp: now + ttl,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  return { token: `${encoded}.${sig}`, ttl };
}

export function verifySessionSignature(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) {
    return null;
  }
  const [encoded, sig] = token.split('.');
  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    const now = Math.floor(Date.now() / 1000);
    if (!payload.exp || payload.exp <= now) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export async function verifySessionToken(token) {
  const payload = verifySessionSignature(token);
  if (!payload) return null;
  if (payload.jti) {
    const rows = await query('SELECT jti FROM revoked_tokens WHERE jti = ? LIMIT 1', [
      payload.jti,
    ]);
    if (rows.length > 0) {
      return null;
    }
  }
  return payload;
}

export async function revokeSessionToken(token) {
  const payload = verifySessionSignature(token);
  if (payload?.jti && payload?.exp) {
    await query(
      'INSERT IGNORE INTO revoked_tokens (jti, expires_at) VALUES (?, FROM_UNIXTIME(?))',
      [payload.jti, payload.exp]
    );
  }
}

export async function getServerSession() {
  await connection();
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export function verifySameOrigin(request) {
  const origin = request.headers.get('origin');
  const host = request.headers.get('host');
  if (!origin || !host) return true;
  try {
    const originHost = new URL(origin).host;
    return originHost === host;
  } catch {
    return false;
  }
}
