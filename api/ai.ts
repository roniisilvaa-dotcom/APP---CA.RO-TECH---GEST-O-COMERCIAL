import { generateText } from 'ai';
import { createOpenAI } from '@ai-sdk/openai';
import crypto from 'crypto';

const SECRET = process.env.AUTH_SECRET || 'dev-insecure-secret-change-me';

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

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); res.status(405).json({ error: 'Método não permitido' }); return; }
  const auth = verifyToken(req.headers?.authorization);
  const isStaff = auth && (auth.role === 'admin' || auth.role === 'employee' || auth.role === 'developer');
  if (!isStaff) { res.status(401).json({ error: 'Não autorizado.' }); return; }

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }

  const mode = body?.mode || 'reply';
  const company = String(body?.company || 'nossa empresa');
  const contact = String(body?.contact || 'Atendimento');

  try {
    let system = '';
    let prompt = '';

    if (mode === 'quote') {
      system = `Você é um assistente comercial de ${company}. A partir da descrição do serviço pedido pelo cliente, escreva uma proposta curta e profissional em português do Brasil: um título do serviço, uma breve descrição do que está incluso e uma observação. Não invente preço; deixe "[valor a definir]". Seja objetivo (máx. 120 palavras).`;
      prompt = `Pedido do cliente: """${String(body?.text || '').slice(0, 1500)}"""`;
    } else {
      const history = Array.isArray(body?.history) ? body.history.slice(-8).map((m: any) => `${m.sender === 'client' ? 'Cliente' : 'Empresa'}: ${m.message}`).join('\n') : '';
      system = `Você é ${contact}, do atendimento de ${company}. Responda ao cliente de forma cordial, profissional e objetiva, em português do Brasil. Seja prestativo e claro. Não invente preços nem datas que não foram informados. Máximo de 60 palavras. Escreva apenas a resposta, sem rótulos.`;
      prompt = `Conversa até aqui:\n${history}\n\nEscreva a próxima resposta da empresa ao cliente.`;
    }

    // Se houver chave OpenAI direta, usa o provider direto (sem precisar de cartão na Vercel).
    // Caso contrário, usa o Vercel AI Gateway (exige cartão p/ créditos grátis).
    const model: any = process.env.OPENAI_API_KEY
      ? createOpenAI({ apiKey: process.env.OPENAI_API_KEY })('gpt-4o-mini')
      : 'openai/gpt-4o-mini';

    const { text } = await generateText({
      model,
      system,
      prompt,
      maxOutputTokens: 400,
      temperature: 0.6,
    });

    res.status(200).json({ text: (text || '').trim() });
  } catch (e: any) {
    res.status(500).json({ error: 'IA indisponível: ' + String(e?.message || e) });
  }
}
