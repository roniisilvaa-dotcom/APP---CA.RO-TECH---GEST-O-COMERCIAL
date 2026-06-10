import React, { useState } from 'react';
import { Service, Client, StaffUser } from '../types';
import { Card, LuxuryLogo } from './Aesthetics';
import {
  Key, Shield, User, Sparkles, ArrowRight, Terminal
} from 'lucide-react';

interface LoginPortalProps {
  services: Service[];
  clients: Client[];
  staffUsers: StaffUser[];
  onLoginStaff: (user: StaffUser) => void;
  onLoginClient: (client: Client) => void;
  onEnterGuest: () => void;
}

export default function LoginPortal({
  staffUsers,
  onLoginStaff,
}: LoginPortalProps) {
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const id = login.toLowerCase().trim();
    const match = staffUsers.find(
      u => (u.login?.toLowerCase() === id || u.email.toLowerCase() === id) && u.password === password
    );

    if (!match) {
      setErrorMsg('Usuário ou senha inválidos.');
      return;
    }
    if (match.status === 'Inativo') {
      setErrorMsg('Esta conta está inativa/suspensa. Solicite liberação ao Administrador.');
      return;
    }
    onLoginStaff(match);
  };

  return (
    <div className="min-h-screen bg-[#070707] text-stone-100 flex flex-col justify-between relative overflow-hidden" id="login-unified-portal">
      {/* Background elegant system grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f1d18_1px,transparent_1px),linear-gradient(to_bottom,#1f1d18_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-35 pointer-events-none" />

      {/* GLAMOROUS TOP BAR */}
      <header className="border-b border-white/5 bg-black/40 backdrop-blur-md sticky top-0 z-40 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-3.5">
          <div className="p-2 border border-[#c5a059]/30 rounded-xl bg-[#c5a059]/10">
            <Sparkles className="w-5 h-5 text-[#c5a059]" />
          </div>
          <div>
            <span className="font-serif tracking-[0.15em] text-[#c5a059] text-base font-light block">CA.RO TECH | GESTÃO</span>
            <span className="text-[9px] uppercase font-mono tracking-[0.3em] text-white/40 block mt-0.5">SISTEMA INTEGRADO DE GESTÃO EMPRESARIAL</span>
          </div>
        </div>
        <div className="flex items-center space-x-3 font-mono text-[10px] tracking-widest text-[#c5a059]">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>SESSÃO ENCRIPTADA E SEGURA</span>
        </div>
      </header>

      {/* LOG IN FORM CONTAINER */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 md:p-8 z-10 w-full max-w-md mx-auto">
        <section className="w-full" id="auth-form-column">
          <Card className="bg-[#0f0f0f]/95 border border-[#c5a059]/30 rounded-2xl p-6 md:p-8 flex flex-col justify-between relative shadow-2xl">
            <div className="space-y-6">
              <div className="text-center space-y-2">
                <LuxuryLogo className="scale-105 mx-auto" />
                <h3 className="text-stone-400 text-[10px] uppercase font-mono tracking-widest mt-1">ACESSO RESTRITO · TERMINAL CORPORATIVO</h3>
              </div>

              {errorMsg && (
                <div className="bg-red-950/20 border border-red-900/40 text-red-300 text-xs p-3.5 rounded-lg flex items-start space-x-2">
                  <span className="mt-0.5">🛑</span>
                  <p className="leading-relaxed font-sans">{errorMsg}</p>
                </div>
              )}

              {/* SIGN-IN FORM */}
              <form onSubmit={handleAuthSubmit} className="space-y-4">
                <div>
                  <label className="block text-[9px] uppercase font-mono tracking-wider text-stone-400 mb-1">Usuário</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#c5a059]/60" />
                    <input
                      type="text"
                      required
                      autoCapitalize="none"
                      autoComplete="username"
                      placeholder="admcaro"
                      value={login}
                      onChange={(e) => setLogin(e.target.value)}
                      className="w-full bg-[#121212] border border-white/10 rounded-lg text-xs py-2.5 pl-10 pr-4 text-white focus:outline-none focus:border-[#c5a059]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[9px] uppercase font-mono tracking-wider text-stone-400 mb-1">Senha de Acesso</label>
                  <div className="relative">
                    <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#c5a059]/60" />
                    <input
                      type="password"
                      required
                      autoComplete="current-password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-[#121212] border border-white/10 rounded-lg text-xs py-2.5 pl-10 pr-4 text-white focus:outline-none focus:border-[#c5a059]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full h-10 mt-2 rounded-lg text-xs font-mono font-bold uppercase tracking-wider bg-white text-black hover:bg-[#e5e5e5] transition cursor-pointer flex items-center justify-center space-x-2 shadow-lg shadow-white/5 border border-white"
                >
                  <span>Entrar no Sistema</span>
                  <ArrowRight className="w-3.5 h-3.5 text-black" />
                </button>
              </form>
            </div>

            {/* ROLE HINTS */}
            <div className="mt-6 border-t border-white/5 pt-4 grid grid-cols-2 gap-2.5">
              <div className="flex items-center gap-2 text-[9px] font-mono text-stone-500 uppercase tracking-wider">
                <Shield className="w-3.5 h-3.5 text-[#69AF52]" />
                <span>Admin opera o sistema</span>
              </div>
              <div className="flex items-center gap-2 text-[9px] font-mono text-stone-500 uppercase tracking-wider justify-end">
                <Terminal className="w-3.5 h-3.5 text-[#c5a059]" />
                <span>Dev controla o app</span>
              </div>
            </div>

            <a href="/?planos" className="mt-4 block text-center text-[10px] font-mono uppercase tracking-wider text-[#c5a059] hover:underline cursor-pointer">
              Conheça os planos & assinatura →
            </a>
          </Card>
        </section>
      </main>

      {/* FOOTER BAR */}
      <footer className="border-t border-white/5 bg-black/40 backdrop-blur-md px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-3 text-[10px] font-mono text-stone-500">
        <div>
          <span>© 2026 CA.RO TECH · GESTÃO EMPRESARIAL. TODOS OS DIREITOS RESERVADOS.</span>
        </div>
        <div className="flex space-x-4">
          <span className="text-[#c5a059]">CANAL SEGURO</span>
          <span></span>
        </div>
      </footer>
    </div>
  );
}
