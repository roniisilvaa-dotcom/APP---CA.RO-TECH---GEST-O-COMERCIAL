import { neon } from '@neondatabase/serverless';
import crypto from 'crypto';

const CONNECTION = process.env.DATABASE_URL || process.env.POSTGRES_URL || '';
const SECRET = process.env.AUTH_SECRET || 'dev-insecure-secret-change-me';

// ───────── helpers (inline) ─────────
function isHashed(stored?: string): boolean { return typeof stored === 'string' && stored.startsWith('scrypt$'); }
function hashPassword(plain: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(plain, salt, 32).toString('hex');
  return `scrypt$${salt}$${hash}`;
}
function fromB64url(s: string): Buffer { return Buffer.from(s.replace(/-/g, '+').replace(/_/g, '/'), 'base64'); }
function b64url(buf: Buffer): string { return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function verifyToken(token?: string | null): { role: string; uid: string } | null {
  if (!token) return null;
  const t = token.startsWith('Bearer ') ? token.slice(7) : token;
  const [body, sig] = t.split('.');
  if (!body || !sig) return null;
  const expected = b64url(crypto.createHmac('sha256', SECRET).update(body).digest());
  try { if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null; } catch { return null; }
  try { return JSON.parse(fromB64url(body).toString('utf8')); } catch { return null; }
}

const ALL_KEYS = ['caro_clients', 'caro_services', 'caro_quotes', 'caro_orders', 'caro_recurrences', 'caro_finance', 'caro_chat_threads', 'caro_chat_messages', 'caro_staff', 'caro_company'];
const CLIENT_WRITABLE = new Set(['caro_quotes', 'caro_orders', 'caro_finance', 'caro_chat_messages', 'caro_chat_threads', 'caro_clients']);

function belongsToClient(key: string, item: any, uid: string): boolean {
  if (key === 'caro_clients') return item?.id === uid;
  return item?.clientId === uid;
}

async function readKv(sql: any): Promise<Record<string, any>> {
  const rows = (await sql`SELECT key, value FROM kv`) as Array<{ key: string; value: unknown }>;
  const out: Record<string, any> = {};
  for (const r of rows) out[r.key] = r.value;
  return out;
}
async function writeKv(sql: any, key: string, value: unknown) {
  await sql`INSERT INTO kv (key, value, updated_at) VALUES (${key}, ${JSON.stringify(value)}::jsonb, now())
            ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`;
}

export default async function handler(req: any, res: any) {
  if (!CONNECTION) { res.status(500).json({ error: 'DATABASE_URL não configurada.' }); return; }

  const auth = verifyToken(req.headers?.authorization);
  if (!auth) { res.status(401).json({ error: 'Não autorizado.' }); return; }
  const isStaff = auth.role === 'admin' || auth.role === 'employee' || auth.role === 'developer';

  const sql = neon(CONNECTION);
  try {
    await sql`CREATE TABLE IF NOT EXISTS kv (key TEXT PRIMARY KEY, value JSONB NOT NULL, updated_at TIMESTAMPTZ NOT NULL DEFAULT now())`;

    if (req.method === 'GET') {
      const data = await readKv(sql);
      if (isStaff) {
        if (Array.isArray(data.caro_staff)) data.caro_staff = data.caro_staff.map((u: any) => ({ ...u, password: '' }));
        res.status(200).json(data);
        return;
      }
      const uid = auth.uid;
      res.status(200).json({
        caro_services: data.caro_services || [],
        caro_company: data.caro_company || null,
        caro_clients: (data.caro_clients || []).filter((c: any) => c.id === uid),
        caro_quotes: (data.caro_quotes || []).filter((x: any) => x.clientId === uid),
        caro_orders: (data.caro_orders || []).filter((x: any) => x.clientId === uid),
        caro_finance: (data.caro_finance || []).filter((x: any) => x.clientId === uid),
        caro_chat_messages: (data.caro_chat_messages || []).filter((x: any) => x.clientId === uid),
        caro_chat_threads: (data.caro_chat_threads || []).filter((x: any) => x.clientId === uid),
      });
      return;
    }

    if (req.method === 'PUT') {
      const key = String(req.query?.key || '');
      if (!ALL_KEYS.includes(key)) { res.status(400).json({ error: 'Coleção inválida.' }); return; }
      let incoming = req.body;
      if (typeof incoming === 'string') { try { incoming = JSON.parse(incoming); } catch { /* keep */ } }
      const current = await readKv(sql);

      if (isStaff) {
        if (key === 'caro_staff' && Array.isArray(incoming)) {
          const existing: any[] = Array.isArray(current.caro_staff) ? current.caro_staff : [];
          const byId = new Map(existing.map((u: any) => [u.id, u]));
          const merged = incoming.map((u: any) => {
            const prev: any = byId.get(u.id);
            let password = u.password;
            if (!password) password = prev?.password || '';
            else if (!isHashed(password)) password = hashPassword(password);
            return { ...u, password };
          });
          await writeKv(sql, key, merged);
          res.status(200).json({ ok: true, key });
          return;
        }
        await writeKv(sql, key, incoming);
        res.status(200).json({ ok: true, key });
        return;
      }

      // cliente: só altera os próprios itens
      if (!CLIENT_WRITABLE.has(key)) { res.status(403).json({ error: 'Sem permissão para alterar esta coleção.' }); return; }
      if (!Array.isArray(incoming)) { res.status(400).json({ error: 'Formato inválido.' }); return; }
      const uid = auth.uid;
      const serverColl: any[] = Array.isArray(current[key]) ? current[key] : [];
      const others = serverColl.filter(item => !belongsToClient(key, item, uid));
      const mine = incoming.filter((item: any) => belongsToClient(key, item, uid));
      await writeKv(sql, key, [...others, ...mine]);
      res.status(200).json({ ok: true, key });
      return;
    }

    res.setHeader('Allow', 'GET, PUT');
    res.status(405).json({ error: 'Método não permitido.' });
  } catch (e: any) {
    res.status(500).json({ error: String(e?.message || e) });
  }
}
