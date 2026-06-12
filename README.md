# CA.RO TECH | GESTÃO

Plataforma de gestão comercial completa: CRM, orçamentos (PDF), ordens de serviço,
agenda, **financeiro completo**, portal do cliente (acesso por QR + CPF) e **IA no atendimento**.

- **No ar:** https://gestao.carostudio.com.br
- **Stack:** React 19 + Vite + Tailwind v4 · API serverless (Vercel Functions) · **Neon Postgres**
- **Repo:** github.com/roniisilvaa-dotcom/APP---CA.RO-TECH---GEST-O-COMERCIAL

## Acesso
| Usuário | Senha | Papel |
|---|---|---|
| `devcaro` | `devcaro` | Desenvolvedor — acesso total (Painel do Dev + "Entrar como Admin" para operar tudo) |

> ⚠️ Troque a senha antes de usar. Novos usuários (até 4) são criados no Painel do Dev → Usuários & Acessos.

**Cliente final:** acessa por `gestao.carostudio.com.br/?app=cliente` (QR no admin → Configurações),
faz login só com o **CPF** cadastrado, vê seus serviços/orçamentos, faz solicitações e paga via PIX.

## Rodar localmente
```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # build de produção
```
Para a API/banco localmente use `vercel dev` (precisa das env vars: `vercel env pull`).

## Banco de dados (Neon)
- Fonte da verdade no Neon (Postgres). Tabela `kv` (JSONB por coleção).
- API protegida por token: `api/auth.ts` (login) e `api/state.ts` (dados).
- Env: `DATABASE_URL`, `AUTH_SECRET` (já configuradas na Vercel).

## IA (assistente de atendimento)
Endpoint `api/ai.ts` — botão "Sugerir resposta com IA" na aba Mensagens.
Para ativar, defina **uma** opção (env var na Vercel):
- `AI_API_KEY` (+ opcional `AI_BASE_URL`, `AI_MODEL`) — qualquer provedor OpenAI-compatível
  (ex.: **Groq grátis sem cartão**: `AI_BASE_URL=https://api.groq.com/openai/v1`, `AI_MODEL=llama-3.3-70b-versatile`)
- `OPENAI_API_KEY` — OpenAI direto
- ou adicionar **cartão** no Vercel AI Gateway (créditos grátis)

## Limites do plano (cliente atual)
- 1 empresa, **máximo 4 usuários**.
- Planos comerciais em `/?planos` (397 / 497 com IA / 619 com IA · mensal/anual).
