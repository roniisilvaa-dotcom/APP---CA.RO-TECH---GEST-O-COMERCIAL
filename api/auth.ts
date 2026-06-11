import { neon } from '@neondatabase/serverless';
import crypto from 'crypto';

const CONNECTION = process.env.DATABASE_URL || process.env.POSTGRES_URL || '';
const SECRET = process.env.AUTH_SECRET || 'dev-insecure-secret-change-me';

// ───────── helpers (inline p/ evitar import cruzado no runtime) ─────────
function hashPassword(plain: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(plain, salt, 32).toString('hex');
  return `scrypt$${salt}$${hash}`;
}
function isHashed(stored?: string): boolean {
  return typeof stored === 'string' && stored.startsWith('scrypt$');
}
function verifyPassword(plain: string, stored?: string): boolean {
  if (!stored) return false;
  if (!isHashed(stored)) return plain === stored;
  const [, salt, hash] = stored.split('$');
  const calc = crypto.scryptSync(plain, salt, 32).toString('hex');
  try { return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(calc, 'hex')); } catch { return false; }
}
function b64url(buf: Buffer): string {
  return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function signToken(payload: { role: string; uid: string }): string {
  const body = b64url(Buffer.from(JSON.stringify({ ...payload, iat: Date.now() })));
  const sig = b64url(crypto.createHmac('sha256', SECRET).update(body).digest());
  return `${body}.${sig}`;
}
function onlyDigits(v: string): string { return (v || '').replace(/\D/g, ''); }

async function getCollection(sql: any, key: string): Promise<any[]> {
  const rows = (await sql`SELECT value FROM kv WHERE key = ${key}`) as Array<{ value: unknown }>;
  const v = rows[0]?.value;
  return Array.isArray(v) ? v : [];
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); res.status(405).json({ error: 'Método não permitido' }); return; }
  if (!CONNECTION) { res.status(500).json({ error: 'Banco não configurado.' }); return; }

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }
  const mode = body?.mode;
  const sql = neon(CONNECTION);

  try {
    if (mode === 'staff') {
      const id = String(body.login || '').toLowerCase().trim();
      const password = String(body.password || '');
      const staff = await getCollection(sql, 'caro_staff');
      const user = staff.find((u: any) => (u.login?.toLowerCase() === id || u.email?.toLowerCase() === id));
      if (!user || !verifyPassword(password, user.password)) { res.status(401).json({ error: 'Usuário ou senha inválidos.' }); return; }
      if (user.status === 'Inativo') { res.status(403).json({ error: 'Conta inativa. Fale com o administrador.' }); return; }

      if (!isHashed(user.password)) {
        const upgraded = staff.map((u: any) => u.id === user.id ? { ...u, password: hashPassword(password) } : u);
        await sql`INSERT INTO kv (key, value, updated_at) VALUES ('caro_staff', ${JSON.stringify(upgraded)}::jsonb, now())
                  ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`;
      }

      const token = signToken({ role: user.role, uid: user.id });
      const { password: _pw, ...safe } = user;
      res.status(200).json({ token, user: safe });
      return;
    }

    if (mode === 'client') {
      const cpf = onlyDigits(String(body.cpf || ''));
      if (cpf.length < 11) { res.status(400).json({ error: 'CPF inválido.' }); return; }
      const clients = await getCollection(sql, 'caro_clients');
      const client = clients.find((c: any) => onlyDigits(String(c.document || '')) === cpf);
      if (!client) { res.status(401).json({ error: 'CPF não encontrado. Solicite seu cadastro à empresa.' }); return; }
      if (client.status === 'Inativo') { res.status(403).json({ error: 'Acesso suspenso. Contate a empresa.' }); return; }
      const token = signToken({ role: 'client', uid: client.id });
      res.status(200).json({ token, client });
      return;
    }

    res.status(400).json({ error: 'Modo de login inválido.' });
  } catch (e: any) {
    res.status(500).json({ error: String(e?.message || e) });
  }
}
