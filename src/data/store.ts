/**
 * Camada de dados compartilhada (Neon via /api), protegida por token.
 * Fonte da verdade no banco; localStorage usado só como cache/sessão.
 */

const API = '/api/state';
const AUTH = '/api/auth';
const TOKEN_KEY = 'caro_token';

export const SHARED_KEYS = [
  'caro_clients', 'caro_services', 'caro_quotes', 'caro_orders',
  'caro_recurrences', 'caro_finance', 'caro_chat_threads',
  'caro_chat_messages', 'caro_staff', 'caro_company',
] as const;

export type SharedKey = typeof SHARED_KEYS[number];

export function getToken(): string {
  try { return localStorage.getItem(TOKEN_KEY) || ''; } catch { return ''; }
}
export function setToken(t: string): void {
  try { localStorage.setItem(TOKEN_KEY, t); } catch { /* ignore */ }
}
export function clearToken(): void {
  try { localStorage.removeItem(TOKEN_KEY); } catch { /* ignore */ }
}

function authHeaders(): Record<string, string> {
  const t = getToken();
  return t ? { Authorization: `Bearer ${t}` } : {};
}

// ───────── Login (servidor) ─────────
export async function apiLoginStaff(login: string, password: string): Promise<any> {
  const res = await fetch(AUTH, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ mode: 'staff', login, password }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || 'Falha no login');
  setToken(data.token);
  return data.user;
}

export async function apiLoginClient(cpf: string): Promise<any> {
  const res = await fetch(AUTH, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ mode: 'client', cpf }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || 'Falha no login');
  setToken(data.token);
  return data.client;
}

// ───────── Dados ─────────
export async function loadAll(): Promise<Record<string, unknown>> {
  const res = await fetch(API, { headers: { 'cache-control': 'no-cache', ...authHeaders() } });
  if (res.status === 401) { clearToken(); throw new Error('Sessão expirada'); }
  if (!res.ok) throw new Error('Falha ao carregar dados (' + res.status + ')');
  return res.json();
}

export async function saveKey(key: SharedKey, value: unknown): Promise<void> {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ }
  const res = await fetch(`${API}?key=${encodeURIComponent(key)}`, {
    method: 'PUT',
    headers: { 'content-type': 'application/json', ...authHeaders() },
    body: JSON.stringify(value),
  });
  if (!res.ok) throw new Error('Falha ao salvar ' + key + ' (' + res.status + ')');
}
