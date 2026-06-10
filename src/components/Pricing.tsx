import React, { useState } from 'react';
import { LuxuryLogo } from './Aesthetics';
import { Check, Sparkles, ArrowLeft, Crown, Zap, Star } from 'lucide-react';
import { getCompany } from '../data/company';

interface Plan {
  id: string;
  name: string;
  monthly: number;
  ia: boolean;
  highlight?: boolean;
  icon: React.ElementType;
  tagline: string;
  features: string[];
}

const PLANS: Plan[] = [
  {
    id: 'essencial',
    name: 'Essencial',
    monthly: 397,
    ia: false,
    icon: Star,
    tagline: 'Gestão comercial completa para começar a organizar tudo.',
    features: [
      'CRM e cadastro de clientes',
      'Orçamentos com PDF e sua logo',
      'Ordens de serviço e agenda',
      'Financeiro com PIX e boleto',
      'Portal do cliente (QR + CPF)',
      'Solicitações e chat com o cliente',
      'Até 3 usuários',
    ],
  },
  {
    id: 'profissional',
    name: 'Profissional',
    monthly: 497,
    ia: true,
    highlight: true,
    icon: Zap,
    tagline: 'Tudo do Essencial + Inteligência Artificial no atendimento.',
    features: [
      'Tudo do plano Essencial',
      'IA integrada no atendimento',
      'Respostas e sugestões automáticas',
      'Relatórios e indicadores',
      'Usuários ilimitados',
      'Suporte prioritário',
    ],
  },
  {
    id: 'premium',
    name: 'Premium',
    monthly: 619,
    ia: true,
    icon: Crown,
    tagline: 'O pacote completo com IA avançada e automações.',
    features: [
      'Tudo do plano Profissional',
      'IA avançada (análise e automações)',
      'Personalização total da marca',
      'Integrações sob medida',
      'Suporte premium dedicado',
    ],
  },
];

const brl = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export default function Pricing() {
  const company = getCompany();
  const [annual, setAnnual] = useState(false);
  // No anual: 2 meses grátis (paga 10 meses)
  const annualTotal = (m: number) => m * 10;
  const perMonth = (m: number) => (annual ? annualTotal(m) / 12 : m);

  const whatsappDigits = (company.phone || '').replace(/\D/g, '');
  const ctaHref = (plan: Plan) => {
    const msg = `Olá! Tenho interesse no plano ${plan.name} (${annual ? 'anual' : 'mensal'}) do ${company.name || 'CA.RO TECH'}.`;
    if (whatsappDigits) {
      const num = whatsappDigits.length <= 11 ? '55' + whatsappDigits : whatsappDigits;
      return `https://wa.me/${num}?text=${encodeURIComponent(msg)}`;
    }
    return `mailto:${company.email || 'contato@carostudio.com.br'}?subject=${encodeURIComponent('Assinatura ' + plan.name)}&body=${encodeURIComponent(msg)}`;
  };

  return (
    <div className="min-h-screen bg-[#141821] text-stone-100 relative overflow-hidden" id="ca-ro-prime-main-driver">
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f1d18_1px,transparent_1px),linear-gradient(to_bottom,#1f1d18_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_60%,transparent_100%)] opacity-25 pointer-events-none" />

      <div className="relative z-10 max-w-6xl mx-auto px-5 py-12">
        {/* Header */}
        <div className="flex items-center justify-between mb-10">
          <a href="/" className="flex items-center gap-2 text-[11px] font-mono text-stone-400 hover:text-white transition">
            <ArrowLeft className="w-4 h-4" /> Voltar
          </a>
          <LuxuryLogo />
          <span className="w-16" />
        </div>

        {/* Hero */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-[#c5a059] border border-[#c5a059]/30 rounded-full px-3 py-1 mb-4">
            <Sparkles className="w-3.5 h-3.5" /> Planos & Assinatura
          </span>
          <h1 className="font-serif text-4xl md:text-5xl font-light text-white">Escolha o plano ideal para o seu negócio</h1>
          <p className="text-sm text-stone-400 mt-3 leading-relaxed">Gestão comercial completa, portal do cliente e Inteligência Artificial. Cancele quando quiser.</p>

          {/* Toggle mensal/anual */}
          <div className="inline-flex items-center gap-3 mt-7 bg-[#0f0f0f] border border-white/10 rounded-full p-1.5">
            <button onClick={() => setAnnual(false)} className={`px-4 py-1.5 rounded-full text-xs font-mono transition cursor-pointer ${!annual ? 'bg-[#c5a059] text-black font-bold' : 'text-stone-400'}`}>Mensal</button>
            <button onClick={() => setAnnual(true)} className={`px-4 py-1.5 rounded-full text-xs font-mono transition cursor-pointer flex items-center gap-1.5 ${annual ? 'bg-[#c5a059] text-black font-bold' : 'text-stone-400'}`}>
              Anual <span className={`text-[9px] px-1.5 py-0.5 rounded-full ${annual ? 'bg-black/20 text-black' : 'bg-emerald-500/20 text-emerald-300'}`}>2 meses grátis</span>
            </button>
          </div>
        </div>

        {/* Plans */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
          {PLANS.map(plan => (
            <div
              key={plan.id}
              className={`relative rounded-2xl p-6 flex flex-col ${plan.highlight ? 'bg-[#1a1f29] border-2 border-[#c5a059] shadow-2xl md:-mt-3 md:mb-3' : 'bg-[#121212] border border-white/10'}`}
            >
              {plan.highlight && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-[9px] font-mono uppercase tracking-widest bg-[#c5a059] text-black font-bold px-3 py-1 rounded-full">Mais popular</span>
              )}
              <div className="flex items-center gap-2.5 mb-1">
                <plan.icon className={`w-5 h-5 ${plan.highlight ? 'text-[#c5a059]' : 'text-stone-300'}`} />
                <h3 className="font-serif text-xl text-white">{plan.name}</h3>
                {plan.ia && <span className="text-[8px] font-mono uppercase bg-[#c5a059]/15 text-[#c5a059] px-1.5 py-0.5 rounded-full border border-[#c5a059]/30">IA</span>}
              </div>
              <p className="text-[11px] text-stone-400 leading-relaxed min-h-[34px]">{plan.tagline}</p>

              <div className="my-5">
                <div className="flex items-end gap-1">
                  <span className="font-serif text-4xl text-white">{brl(perMonth(plan.monthly)).replace(/\s/g, ' ')}</span>
                  <span className="text-xs text-stone-500 mb-1.5">/mês</span>
                </div>
                {annual ? (
                  <p className="text-[11px] text-emerald-400 mt-1">{brl(annualTotal(plan.monthly))} por ano · 2 meses grátis</p>
                ) : (
                  <p className="text-[11px] text-stone-500 mt-1">cobrado mensalmente</p>
                )}
              </div>

              <a
                href={ctaHref(plan)}
                target="_blank"
                rel="noopener noreferrer"
                className={`block text-center py-3 rounded-xl text-xs font-mono font-bold uppercase tracking-wider transition cursor-pointer mb-5 ${plan.highlight ? 'bg-[#c5a059] text-black hover:bg-[#d4b06a]' : 'bg-white text-black hover:bg-stone-200'}`}
              >
                Assinar {plan.name}
              </a>

              <ul className="space-y-2.5 mt-auto">
                {plan.features.map((f, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-stone-300">
                    <Check className="w-4 h-4 text-[#c5a059] shrink-0 mt-0.5" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <p className="text-center text-[11px] text-stone-500 mt-10 font-mono">
          Valores em reais (BRL). Dúvidas? Fale com {company.name || 'CA.RO TECH'}{whatsappDigits ? ' no WhatsApp' : ''}.
        </p>
      </div>
    </div>
  );
}
