import React, { useState } from 'react';
import {
  Settings, Users, Briefcase, FileText, ClipboardList, Calendar, DollarSign,
  MessageSquare, QrCode, Sparkles, Shield, ChevronDown, ArrowRight, PlayCircle,
} from 'lucide-react';

type Tab = string;

interface TutorialProps {
  onNavigate: (tab: Tab) => void;
}

interface Step {
  id: string;
  icon: React.ElementType;
  title: string;
  tab?: Tab;
  what: string;
  steps: string[];
  tip?: string;
}

const SECTIONS: Step[] = [
  {
    id: 'config', icon: Settings, title: '1. Comece por aqui — Configurações', tab: 'settings',
    what: 'Aqui ficam os dados da sua empresa que aparecem nos orçamentos, no PIX e no portal do cliente.',
    steps: [
      'Abra a aba Configurações.',
      'Envie sua Logo e, se quiser, uma Foto (fachada/responsável).',
      'Preencha Nome da empresa, Nome do responsável (aparece no botão "Falar com…"), CNPJ/CPF, Telefone/WhatsApp, E-mail e Endereço.',
      'Informe sua Chave PIX — é ela que o cliente usa para pagar.',
      'Clique em "Salvar Configurações".',
      'Logo abaixo, está o QR Code de acesso do cliente (você pode imprimir ou baixar).',
    ],
    tip: 'Faça isso primeiro: sem esses dados, os PDFs e o PIX saem genéricos.',
  },
  {
    id: 'clientes', icon: Users, title: '2. Cadastrar clientes (CRM)', tab: 'crm',
    what: 'Seus clientes. O CPF cadastrado é o que o cliente usa para entrar no portal dele.',
    steps: [
      'Abra Clientes / CRM.',
      'Clique em "Novo Cliente".',
      'Preencha nome, CPF, telefone, e-mail e endereço.',
      'Salve. O cliente já pode acessar o portal pelo CPF.',
    ],
    tip: 'Atalho com IA: na caixa dourada "Assistente IA", digite por exemplo "cadastrar cliente João Silva, CPF 123.456.789-09, telefone (11) 99999-0000" — a IA cadastra sozinha.',
  },
  {
    id: 'servicos', icon: Briefcase, title: '3. Cadastrar seus serviços', tab: 'services',
    what: 'O que sua empresa oferece (nome e preço). Serve de base para os orçamentos.',
    steps: [
      'Abra Serviços & Checklists.',
      'Cadastre cada serviço com nome e preço.',
      'Pronto: eles aparecem como sugestão na hora de montar um orçamento.',
    ],
  },
  {
    id: 'orcamentos', icon: FileText, title: '4. Fazer orçamento e gerar PDF', tab: 'quotes',
    what: 'Crie propostas para o cliente — com PDF da sua marca e envio por WhatsApp.',
    steps: [
      'Abra Orçamentos.',
      'Clique em "Emitir Proposta".',
      'Informe o cliente (pode digitar o nome, sem precisar cadastrar) e adicione os itens.',
      'Gere o PDF — ele sai com a sua logo e dados.',
      'Envie por WhatsApp em um clique.',
      'Quando o cliente aprovar, converta em Ordem de Serviço.',
    ],
  },
  {
    id: 'ordens', icon: ClipboardList, title: '5. Ordens de Serviço', tab: 'orders',
    what: 'Acompanhe a execução de cada trabalho: status, checklist, fotos e assinatura.',
    steps: [
      'Abra Ordens de Serviço.',
      'Veja os trabalhos em andamento e mude o status conforme avança.',
      'Marque os itens do checklist e anexe fotos do antes/depois.',
    ],
  },
  {
    id: 'agenda', icon: Calendar, title: '6. Agenda', tab: 'calendar',
    what: 'Visão da semana atual com os atendimentos programados.',
    steps: ['Abra Agenda Inteligente.', 'Navegue pelos dias da semana para ver os atendimentos.'],
  },
  {
    id: 'financeiro', icon: DollarSign, title: '7. Financeiro (entradas e saídas)', tab: 'finance',
    what: 'Controle completo do dinheiro: o que entra, o que sai, vencidos e contas fixas.',
    steps: [
      'Abra Fluxo Financeiro.',
      'Use "+ Receita" para entradas e "+ Despesa" para saídas (aluguel, material, folha…).',
      'Veja os KPIs do mês: Recebido, Pago, Saldo e Em aberto.',
      'Marque um lançamento como pago escolhendo a forma (PIX, dinheiro, cartão…).',
      'Itens vencidos aparecem destacados em vermelho.',
      'Para contas que repetem todo mês, marque "fixo" e use "Lançar fixas do mês".',
      'Troque o mês no seletor para ver outros períodos.',
    ],
  },
  {
    id: 'mensagens', icon: MessageSquare, title: '8. Mensagens + IA de atendimento', tab: 'messages',
    what: 'Central de conversas com seus clientes. A IA sugere respostas para você.',
    steps: [
      'Abra Mensagens.',
      'Quando um cliente fizer uma solicitação, ela aparece como uma conversa.',
      'Clique na conversa e use o botão "Sugerir resposta com IA" — revise e envie.',
    ],
  },
  {
    id: 'portal', icon: QrCode, title: '9. Portal do Cliente (QR + CPF)',
    what: 'Como o seu cliente acessa o aplicativo dele.',
    steps: [
      'Em Configurações, pegue o QR Code (imprima, mande no WhatsApp ou cole no balcão).',
      'O cliente escaneia o QR e digita o CPF cadastrado.',
      'No portal, ele acompanha serviços e orçamentos, faz novas solicitações e paga por PIX.',
    ],
    tip: 'Importante: o cliente só entra se você já tiver cadastrado o CPF dele em Clientes.',
  },
  {
    id: 'ia', icon: Sparkles, title: '10. Assistente IA (Cortex™)',
    what: 'Um assistente que fica em todas as telas, no botão dourado no canto inferior direito.',
    steps: [
      'Clique no botão dourado (✨) no canto inferior direito.',
      'Peça em português, por exemplo: "cadastrar cliente Maria, CPF…", "lançar despesa de aluguel 1500", "quanto recebi esse mês?", "abrir financeiro".',
      'A IA responde e já executa a ação para você.',
    ],
  },
  {
    id: 'usuarios', icon: Shield, title: '11. Usuários e senha',
    what: 'Crie até 4 usuários e troque as senhas no Painel do Desenvolvedor.',
    steps: [
      'Entre como desenvolvedor (devcaro) e abra "Usuários & Acessos".',
      'Edite a senha do seu usuário (troque a senha padrão antes de usar de verdade).',
      'Crie novos usuários (até 4) e defina as permissões de cada um.',
    ],
  },
];

export default function Tutorial({ onNavigate }: TutorialProps) {
  const [open, setOpen] = useState<string>('config');

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="relative overflow-hidden rounded-2xl border border-[#c5a059]/30 bg-gradient-to-br from-[#161616] to-[#0d0d0d] p-6">
        <div className="absolute top-0 right-0 p-6 opacity-10"><PlayCircle className="w-32 h-32 text-[#c5a059]" /></div>
        <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#c5a059]">Tour pela ferramenta</span>
        <h2 className="font-serif text-3xl text-white mt-1">Como usar o sistema</h2>
        <p className="text-sm text-stone-400 mt-2 max-w-xl leading-relaxed">
          Um passo a passo de cada parte, na ordem ideal de uso. Clique em cada item para expandir
          e use os botões para abrir a tela e praticar.
        </p>
      </div>

      <div className="space-y-3">
        {SECTIONS.map(s => {
          const isOpen = open === s.id;
          const Icon = s.icon;
          return (
            <div key={s.id} className="bg-[#121212] border border-white/5 rounded-xl overflow-hidden">
              <button
                onClick={() => setOpen(isOpen ? '' : s.id)}
                className="w-full flex items-center justify-between gap-3 p-4 text-left cursor-pointer hover:bg-white/5 transition"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-[#c5a059]/10 border border-[#c5a059]/30 shrink-0"><Icon className="w-4 h-4 text-[#c5a059]" /></div>
                  <span className="text-sm font-semibold text-white">{s.title}</span>
                </div>
                <ChevronDown className={`w-4 h-4 text-stone-400 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
              </button>

              {isOpen && (
                <div className="px-4 pb-5 pt-1 space-y-3 border-t border-white/5">
                  <p className="text-xs text-stone-400 leading-relaxed pt-3">{s.what}</p>
                  <ol className="space-y-2">
                    {s.steps.map((st, i) => (
                      <li key={i} className="flex gap-2.5 text-xs text-stone-200 leading-relaxed">
                        <span className="shrink-0 w-5 h-5 rounded-full bg-[#c5a059]/15 text-[#c5a059] text-[10px] font-bold flex items-center justify-center mt-0.5">{i + 1}</span>
                        <span>{st}</span>
                      </li>
                    ))}
                  </ol>
                  {s.tip && (
                    <p className="text-[11px] text-[#c5a059] bg-[#c5a059]/5 border border-[#c5a059]/20 rounded-lg p-2.5 leading-relaxed">
                      💡 {s.tip}
                    </p>
                  )}
                  {s.tab && (
                    <button
                      onClick={() => onNavigate(s.tab!)}
                      className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider bg-[#c5a059] text-black px-3 py-2 rounded-lg hover:bg-[#d4b06a] transition cursor-pointer"
                    >
                      Abrir esta tela <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <p className="text-center text-[11px] font-mono text-stone-500">
        Dúvida em qualquer tela? Use o Assistente IA (botão ✨ no canto inferior direito).
      </p>
    </div>
  );
}
