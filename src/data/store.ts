/**
 * Camada de dados compartilhada (Neon via /api/state).
 * Fonte da verdade no banco; localStorage usado só como cache offline.
 */

const API = '/api/state';

export const SHARED_KEYS = [
  'caro_clients', 'caro_services', 'caro_quotes', 'caro_orders',
  'caro_recurrences', 'caro_finance', 'caro_chat_threads',
  'caro_chat_messages', 'caro_staff', 'caro_company',
] as const;

export type SharedKey = typeof SHARED_KEYS[number];

/** Carrega todas as coleções do banco. Lança erro se a API falhar. */
export async function loadAll(): Promise<Record<string, unknown>> {
  const res = await fetch(API, { headers: { 'cache-control': 'no-cache' } });
  if (!res.ok) throw new Error('Falha ao carregar dados (' + res.status + ')');
  return res.json();
}

/** Grava/atualiza uma coleção no banco (fire-and-forget com retry simples). */
export async function saveKey(key: SharedKey, value: unknown): Promise<void> {
  // cache local imediato
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ }
  const res = await fetch(`${API}?key=${encodeURIComponent(key)}`, {
    method: 'PUT',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(value),
  });
  if (!res.ok) throw new Error('Falha ao salvar ' + key + ' (' + res.status + ')');
}
