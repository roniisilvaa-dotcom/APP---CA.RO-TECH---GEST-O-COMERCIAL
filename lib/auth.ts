import crypto from 'crypto';

const SECRET = process.env.AUTH_SECRET || 'dev-insecure-secret-change-me';

// ───────── Senhas (scrypt) ─────────
export function hashPassword(plain: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(plain, salt, 32).toString('hex');
  return `scrypt$${salt}$${hash}`;
}

export function isHashed(stored: string | undefined): boolean {
  return typeof stored === 'string' && stored.startsWith('scrypt$');
}

export function verifyPassword(plain: string, stored: string | undefined): boolean {
  if (!stored) return false;
  if (!isHashed(stored)) {
    // legado em texto puro
    return plain === stored;
  }
  const [, salt, hash] = stored.split('$');
  const calc = crypto.scryptSync(plain, salt, 32).toString('hex');
  try {
    return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(calc, 'hex'));
  } catch {
    return false;
  }
}

// ───────── Token (HMAC) ─────────
export interface TokenPayload {
  role: 'admin' | 'employee' | 'developer' | 'client';
  uid: string;       // id do usuário (staff) ou do cliente
  iat: number;
}

function b64url(buf: Buffer): string {
  return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function fromB64url(s: string): Buffer {
  return Buffer.from(s.replace(/-/g, '+').replace(/_/g, '/'), 'base64');
}

export function signToken(payload: Omit<TokenPayload, 'iat'>): string {
  const body = b64url(Buffer.from(JSON.stringify({ ...payload, iat: Date.now() })));
  const sig = b64url(crypto.createHmac('sha256', SECRET).update(body).digest());
  return `${body}.${sig}`;
}

export function verifyToken(token: string | undefined | null): TokenPayload | null {
  if (!token) return null;
  const t = token.startsWith('Bearer ') ? token.slice(7) : token;
  const [body, sig] = t.split('.');
  if (!body || !sig) return null;
  const expected = b64url(crypto.createHmac('sha256', SECRET).update(body).digest());
  try {
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  } catch {
    return null;
  }
  try {
    return JSON.parse(fromB64url(body).toString('utf8')) as TokenPayload;
  } catch {
    return null;
  }
}

export function onlyDigits(v: string): string {
  return (v || '').replace(/\D/g, '');
}
