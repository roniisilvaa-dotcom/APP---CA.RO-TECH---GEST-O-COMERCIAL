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

    if (mode === 'assistant') {
      const ctx = body?.context || {};
      const ctxLine = `clientes=${ctx.clients ?? 0}; orçamentos=${ctx.quotes ?? 0}; ordens=${ctx.orders ?? 0}; recebido no mês=R$${ctx.recebidoMes ?? 0}; a receber=R$${ctx.aReceber ?? 0}; a pagar=R$${ctx.aPagar ?? 0}; aba atual=${ctx.tab ?? 'dashboard'}`;
      const hist = Array.isArray(body?.history) ? body.history.slice(-6).map((m: any) => `${m.role === 'user' ? 'Gestor' : 'Assistente'}: ${m.text}`).join('\n') : '';
      system = `Você é o Assistente CA.RO (tecnologia CA.RO Cortex), embutido no sistema de gestão de ${company}. Você ajuda o GESTOR (quem usa o software) a tirar dúvidas de uso e a EXECUTAR ações. Responda SEMPRE com um JSON válido (sem markdown, sem texto fora do JSON):
{"reply":"resposta curta, amigável e útil ao gestor (PT-BR)","action":{"type":"create_client|finance_entry|search_client|navigate|none","name":"","document":"","phone":"","email":"","city":"","address":"","ftype":"receber|pagar","description":"","amount":0,"dueDate":"","category":"","status":"Aguardando pagamento|Pago total","query":"","tab":""}}
Ações disponíveis:
- create_client: cadastrar cliente (preencha só os campos informados).
- finance_entry: lançar no financeiro (ftype, description, amount número, dueDate AAAA-MM-DD opcional, category, status).
- search_client: buscar cliente (query).
- navigate: abrir uma aba. tab ∈ [dashboard, crm, messages, services, quotes, orders, calendar, finance, settings, about].
- none: só explicação/dúvida (responda no reply, sem ação).
Se o gestor pedir um resumo/quanto faturou/etc., responda usando o contexto. Seja proativo e claro. Nunca invente dados que o gestor não deu.
Contexto atual do sistema: ${ctxLine}.`;
      prompt = `Conversa:\n${hist}\n\nGestor: """${String(body?.text || '').slice(0, 800)}"""`;
    } else if (mode === 'crm') {
      const clientsCtx = Array.isArray(body?.clients)
        ? body.clients.slice(0, 200).map((c: any) => `id=${c.id} | nome=${c.name} | cpf=${c.document || ''}`).join('\n')
        : '';
      system = `Você é o assistente de gestão de ${company}. O gestor vai te dar um comando em português sobre CLIENTES. Decida a ação e responda APENAS com um JSON válido (sem markdown, sem texto fora do JSON), no formato:
{"action":"create|update|search|none","client":{"name":"","document":"","phone":"","email":"","city":"","address":""},"matchId":"","query":"","reply":""}
Regras:
- "create": preencha em "client" só os campos informados; "reply" confirma o cadastro.
- "update": "matchId" = id do cliente existente (use a lista de contexto p/ achar por nome ou CPF); coloque os campos a alterar dentro de "client"; "reply" confirma.
- "search": "query" = termo de busca (nome/cpf); "reply" comenta.
- "none": quando não for sobre clientes; explique em "reply".
Não invente dados não informados. "document" é o CPF/CNPJ só com o que o gestor disse.`;
      prompt = `Clientes cadastrados (contexto):\n${clientsCtx || '(nenhum)'}\n\nComando do gestor: """${String(body?.text || '').slice(0, 800)}"""`;
    } else if (mode === 'quote') {
      system = `Você é um assistente comercial de ${company}. A partir da descrição do serviço pedido pelo cliente, escreva uma proposta curta e profissional em português do Brasil: um título do serviço, uma breve descrição do que está incluso e uma observação. Não invente preço; deixe "[valor a definir]". Seja objetivo (máx. 120 palavras).`;
      prompt = `Pedido do cliente: """${String(body?.text || '').slice(0, 1500)}"""`;
    } else {
      const history = Array.isArray(body?.history) ? body.history.slice(-8).map((m: any) => `${m.sender === 'client' ? 'Cliente' : 'Empresa'}: ${m.message}`).join('\n') : '';
      system = `Você é ${contact}, do atendimento de ${company}. Responda ao cliente de forma cordial, profissional e objetiva, em português do Brasil. Seja prestativo e claro. Não invente preços nem datas que não foram informados. Máximo de 60 palavras. Escreva apenas a resposta, sem rótulos.`;
      prompt = `Conversa até aqui:\n${history}\n\nEscreva a próxima resposta da empresa ao cliente.`;
    }

    // Provedor flexível:
    //  - AI_API_KEY (+ AI_BASE_URL/AI_MODEL opcionais) → provider OpenAI-compatível direto
    //    (ex.: Groq grátis sem cartão: AI_BASE_URL=https://api.groq.com/openai/v1, AI_MODEL=llama-3.3-70b-versatile)
    //  - OPENAI_API_KEY → OpenAI direto
    //  - senão → Vercel AI Gateway (exige cartão p/ créditos grátis)
    const apiKey = process.env.AI_API_KEY || process.env.OPENAI_API_KEY || '';
    const baseURL = process.env.AI_BASE_URL || undefined;
    const modelName = process.env.AI_MODEL || 'gpt-4o-mini';
    const model: any = apiKey
      ? createOpenAI({ apiKey, baseURL })(modelName)
      : 'openai/gpt-4o-mini';

    const { text } = await generateText({
      model,
      system,
      prompt,
      maxOutputTokens: (mode === 'crm' || mode === 'assistant') ? 600 : 400,
      temperature: (mode === 'crm' || mode === 'assistant') ? 0.2 : 0.6,
    });

    const out = (text || '').trim();
    if (mode === 'crm' || mode === 'assistant') {
      // extrai o JSON da resposta (remove cercas de markdown se houver)
      const jsonStr = out.replace(/```json|```/g, '').trim();
      const start = jsonStr.indexOf('{');
      const end = jsonStr.lastIndexOf('}');
      try {
        const parsed = JSON.parse(jsonStr.slice(start, end + 1));
        res.status(200).json(parsed);
      } catch {
        res.status(200).json({ action: 'none', reply: out });
      }
      return;
    }

    res.status(200).json({ text: out });
  } catch (e: any) {
    res.status(500).json({ error: 'IA indisponível: ' + String(e?.message || e) });
  }
}
