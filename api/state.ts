import { neon } from '@neondatabase/serverless';

/**
 * API de estado compartilhado (Neon Postgres).
 * Guarda cada "coleção" do app como um documento JSONB, acessível por todos
 * os dispositivos. Substitui o localStorage como fonte da verdade.
 *
 *   GET  /api/state            -> { [key]: value, ... }  (todas as coleções)
 *   PUT  /api/state?key=NOME   body=JSON                 -> grava/atualiza uma coleção
 */

const CONNECTION = process.env.DATABASE_URL || process.env.POSTGRES_URL || '';

// Chaves permitidas (coleções compartilhadas do app)
const ALLOWED = new Set([
  'caro_clients', 'caro_services', 'caro_quotes', 'caro_orders',
  'caro_recurrences', 'caro_finance', 'caro_chat_threads',
  'caro_chat_messages', 'caro_staff', 'caro_company',
]);

async function ensureTable(sql: ReturnType<typeof neon>) {
  await sql`CREATE TABLE IF NOT EXISTS kv (
    key TEXT PRIMARY KEY,
    value JSONB NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
  )`;
}

export default async function handler(req: any, res: any) {
  if (!CONNECTION) {
    res.status(500).json({ error: 'DATABASE_URL não configurada. Conecte o Neon no painel da Vercel.' });
    return;
  }

  const sql = neon(CONNECTION);

  try {
    await ensureTable(sql);

    if (req.method === 'GET') {
      const rows = (await sql`SELECT key, value FROM kv`) as Array<{ key: string; value: unknown }>;
      const out: Record<string, unknown> = {};
      for (const r of rows) out[r.key] = r.value;
      res.status(200).json(out);
      return;
    }

    if (req.method === 'PUT') {
      const key = String(req.query?.key || '');
      if (!ALLOWED.has(key)) {
        res.status(400).json({ error: 'Coleção inválida: ' + key });
        return;
      }
      let body = req.body;
      if (typeof body === 'string') {
        try { body = JSON.parse(body); } catch { /* keep string */ }
      }
      const json = JSON.stringify(body ?? null);
      await sql`
        INSERT INTO kv (key, value, updated_at)
        VALUES (${key}, ${json}::jsonb, now())
        ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()
      `;
      res.status(200).json({ ok: true, key });
      return;
    }

    res.setHeader('Allow', 'GET, PUT');
    res.status(405).json({ error: 'Método não permitido' });
  } catch (e: any) {
    res.status(500).json({ error: String(e?.message || e) });
  }
}
