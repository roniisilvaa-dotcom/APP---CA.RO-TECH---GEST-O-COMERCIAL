import React, { useState } from 'react';
import { Client } from '../types';
import { LuxuryLogo } from './Aesthetics';
import { IdCard, ArrowRight, ShieldCheck } from 'lucide-react';
import { getCompany } from '../data/company';
import { apiLoginClient } from '../data/store';

interface ClientLoginProps {
  clients: Client[];
  onLoginClient: (client: Client) => void;
}

function onlyDigits(v: string) {
  return (v || '').replace(/\D/g, '');
}

export default function ClientLogin({ onLoginClient }: ClientLoginProps) {
  const company = getCompany();
  const [cpf, setCpf] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const digits = onlyDigits(cpf);
    if (digits.length < 11) {
      setErrorMsg('Digite um CPF válido (11 dígitos).');
      return;
    }
    setLoading(true);
    try {
      const client = await apiLoginClient(digits);
      onLoginClient(client);
    } catch (err) {
      setErrorMsg((err as Error).message || 'Não foi possível entrar.');
    } finally {
      setLoading(false);
    }
  };

  // Máscara simples de CPF enquanto digita
  const formatCpf = (v: string) => {
    const d = onlyDigits(v).slice(0, 11);
    return d
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
  };

  return (
    <div className="min-h-screen bg-[#141821] text-stone-100 flex flex-col justify-between relative overflow-hidden" id="login-unified-portal">
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f1d18_1px,transparent_1px),linear-gradient(to_bottom,#1f1d18_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-30 pointer-events-none" />

      <header className="border-b border-white/5 bg-black/30 backdrop-blur-md px-6 py-4 flex items-center justify-between gap-4 relative z-10">
        <div className="flex items-center gap-3">
          {company.logoDataUrl ? (
            <img src={company.logoDataUrl} alt="Logo" className="h-9 w-9 object-contain rounded-lg bg-white/5 p-1 border border-white/10" />
          ) : (
            <div className="h-9 w-9 rounded-lg flex items-center justify-center text-sm font-serif font-bold" style={{ background: company.accent || '#c5a059', color: '#000' }}>
              {(company.name || 'CA').slice(0, 2).toUpperCase()}
            </div>
          )}
          <div>
            <span className="font-serif tracking-wide text-white text-sm font-light block">{company.name || 'CA.RO TECH'}</span>
            <span className="text-[9px] uppercase font-mono tracking-[0.3em] text-white/40 block mt-0.5">Portal do Cliente</span>
          </div>
        </div>
        <div className="flex items-center gap-2 font-mono text-[10px] tracking-widest text-emerald-400">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> SEGURO
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 z-10 w-full max-w-sm mx-auto">
        <div className="w-full bg-[#0f0f0f]/95 border border-[#c5a059]/30 rounded-2xl p-7 shadow-2xl">
          <div className="text-center space-y-2 mb-6">
            <LuxuryLogo className="scale-100 mx-auto" />
            <h3 className="text-stone-300 text-sm font-sans mt-2">Acesse com seu CPF</h3>
            <p className="text-[11px] text-stone-500 font-sans leading-relaxed">Use o mesmo CPF informado no seu cadastro para acompanhar serviços, propostas e fazer solicitações.</p>
          </div>

          {errorMsg && (
            <div className="bg-red-950/20 border border-red-900/40 text-red-300 text-xs p-3 rounded-lg mb-4 flex items-start gap-2">
              <span className="mt-0.5">🛑</span>
              <p className="leading-relaxed">{errorMsg}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[9px] uppercase font-mono tracking-wider text-stone-400 mb-1">Seu CPF</label>
              <div className="relative">
                <IdCard className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#c5a059]/70" />
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  autoFocus
                  placeholder="000.000.000-00"
                  value={cpf}
                  onChange={(e) => setCpf(formatCpf(e.target.value))}
                  className="w-full bg-[#141414] border border-white/10 rounded-lg text-base tracking-wider py-3 pl-10 pr-4 text-white focus:outline-none focus:border-[#c5a059] text-center font-mono"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 rounded-lg text-xs font-mono font-bold uppercase tracking-wider text-black hover:opacity-95 transition cursor-pointer flex items-center justify-center gap-2 shadow-lg disabled:opacity-60"
              style={{ background: company.accent || '#c5a059' }}
            >
              <span>{loading ? 'Entrando…' : 'Acessar meu portal'}</span>
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-white/5 flex items-center justify-center gap-2 text-[10px] font-mono text-stone-500">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500/70" />
            <span>Acesso exclusivo via CPF cadastrado</span>
          </div>
        </div>
      </main>

      <footer className="border-t border-white/5 bg-black/30 backdrop-blur-md px-6 py-3 text-center text-[10px] font-mono text-stone-500 relative z-10">
        © 2026 {company.name || 'CA.RO TECH'} · Portal do Cliente
      </footer>
    </div>
  );
}
