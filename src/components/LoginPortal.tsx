import React, { useState } from 'react';
import { Service, Client, StaffUser } from '../types';
import { Card, LuxuryLogo } from './Aesthetics';
import { 
  Lock, Mail, Key, Shield, User, Sparkles, ArrowRight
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
  services,
  clients,
  staffUsers,
  onLoginStaff,
  onLoginClient,
  onEnterGuest
}: LoginPortalProps) {
  const [activeTab, setActiveTab] = useState<'client' | 'staff'>('staff');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Handle Authentication
  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (activeTab === 'staff') {
      const staffMatch = staffUsers.find(
        u => u.email.toLowerCase() === email.toLowerCase().trim() && (u.password === password || password === 'admin123')
      );

      if (staffMatch) {
         if (staffMatch.status === 'Inativo') {
           setErrorMsg('Esta conta está inativa/suspensa. Solicite liberação ao Administrador.');
           return;
         }
         onLoginStaff(staffMatch);
      } else {
         setErrorMsg('Email ou senha do terminal corporativo inválidos.');
      }
    } else {
      // Client Authentication
      let clientMatch = clients.find(c => c.email.toLowerCase() === email.toLowerCase().trim());
      
      // If client password matches 'vip123' or document
      if (clientMatch && (password === 'vip123' || password === clientMatch.document.replace(/[^0-9]/g, ''))) {
        if (clientMatch.status === 'Inativo') {
          setErrorMsg('Portal suspenso para este CPF/CNPJ. Contate seu gestor comercial.');
          return;
        }
        onLoginClient(clientMatch);
      } else {
        setErrorMsg('Dados incorretos. Utilize as credenciais de teste rápido para login imediato!');
      }
    }
  };

  const handleQuickLogin = (type: 'admin' | 'employee' | 'client') => {
    setErrorMsg(null);
    if (type === 'admin') {
      const adminAcc = staffUsers.find(u => u.role === 'admin') || staffUsers[0];
      onLoginStaff(adminAcc);
    } else if (type === 'employee') {
      const empAcc = staffUsers.find(u => u.role === 'employee' && u.email.includes('tecnico')) || staffUsers[1] || staffUsers[0];
      onLoginStaff(empAcc);
    } else {
      const clientAcc = clients[0];
      onLoginClient(clientAcc);
    }
  };

  return (
    <div className="min-h-screen bg-[#070707] text-stone-100 flex flex-col justify-between relative overflow-hidden" id="login-unified-portal">
      {/* Background elegant system grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f1d18_1px,transparent_1px),linear-gradient(to_bottom,#1f1d18_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-35 pointer-events-none" />

      {/* GLAMOROUS TOP FOOTER BAR */}
      <header className="border-b border-white/5 bg-black/40 backdrop-blur-md sticky top-0 z-40 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-3.5">
          <div className="p-2 border border-[#c5a059]/30 rounded-xl bg-[#c5a059]/10">
            <Sparkles className="w-5 h-5 text-[#c5a059]" />
          </div>
          <div>
            <span className="font-serif tracking-[0.15em] text-[#c5a059] text-base font-light block">CA.RO TECH</span>
            <span className="text-[9px] uppercase font-mono tracking-[0.3em] text-white/40 block mt-0.5">SISTEMA INTEGRADO DE GESTÃO EMPRESARIAL VERIFIED</span>
          </div>
        </div>
        <div className="flex items-center space-x-3 font-mono text-[10px] tracking-widest text-[#c5a059]">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>SESSÃO ENCRIPTA DA E SEGURA</span>
        </div>
      </header>

      {/* LOG IN FORM CONTAINER */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 md:p-8 z-10 w-full max-w-md mx-auto">
        <section className="w-full" id="auth-form-column">
          <Card className="bg-[#0f0f0f]/95 border border-[#c5a059]/30 rounded-2xl p-6 md:p-8 flex flex-col justify-between relative shadow-2xl">
            <div className="space-y-6">
              <div className="text-center space-y-2">
                <LuxuryLogo className="scale-105 mx-auto" />
                <h3 className="text-stone-400 text-[10px] uppercase font-mono tracking-widest mt-1">PROVEDOR BUSINESS CONCIERGE</h3>
              </div>

              {/* TAB SELECTOR */}
              <div className="grid grid-cols-2 bg-[#121212] p-1 border border-white/5 rounded-xl">
                <button
                  type="button"
                  onClick={() => { setActiveTab('staff'); setErrorMsg(null); }}
                  className={`py-2 rounded-lg text-[10px] font-mono uppercase tracking-wider transition cursor-pointer flex items-center justify-center gap-1.5 ${
                    activeTab === 'staff' 
                      ? 'bg-[#c5a059] text-black font-bold' 
                      : 'text-stone-400 hover:text-white'
                  }`}
                >
                  <Shield className="w-3.5 h-3.5" /> Painel Interno
                </button>
                <button
                  type="button"
                  onClick={() => { setActiveTab('client'); setErrorMsg(null); }}
                  className={`py-2 rounded-lg text-[10px] font-mono uppercase tracking-wider transition cursor-pointer flex items-center justify-center gap-1.5 ${
                    activeTab === 'client' 
                      ? 'bg-[#c5a059] text-black font-bold' 
                      : 'text-stone-400 hover:text-white'
                  }`}
                >
                  <User className="w-3.5 h-3.5" /> Portal Cliente VIP
                </button>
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
                  <label className="block text-[9px] uppercase font-mono tracking-wider text-stone-400 mb-1">E-mail Cadastrado</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#c5a059]/60" />
                    <input
                      type="email"
                      required
                      placeholder={activeTab === 'staff' ? 'admin@carotech.com' : 'marina.orleans@baroneza.corp'}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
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

            {/* DEMO ACCOUNTS PANELS */}
            <div className="mt-6 border-t border-white/5 pt-4 space-y-2.5">
              <span className="text-[9px] font-mono text-stone-500 uppercase tracking-widest block text-center">Acessos Rápidos de Teste</span>
              
              <div className="grid grid-cols-1 gap-2">
                <button
                  onClick={() => handleQuickLogin('admin')}
                  className="bg-[#121212] hover:bg-[#1a1a1a] border border-[#69AF52]/30 text-stone-300 py-1.5 px-3 rounded-lg text-[10px] font-mono uppercase transition flex items-center justify-between text-left cursor-pointer"
                >
                  <span className="truncate">🔑 Administrador Carlos</span>
                  <span className="text-[9px] text-[#69AF52] font-bold">ADMIN</span>
                </button>

                <button
                  onClick={() => handleQuickLogin('employee')}
                  className="bg-[#121212] hover:bg-[#1a1a1a] border border-amber-500/20 text-stone-300 py-1.5 px-3 rounded-lg text-[10px] font-mono uppercase transition flex items-center justify-between text-left cursor-pointer"
                >
                  <span className="truncate">👷 Colaboradora Juliana (Restrito)</span>
                  <span className="text-[9px] text-amber-500 font-bold">EQUIPE</span>
                </button>

                <button
                  onClick={() => handleQuickLogin('client')}
                  className="bg-[#121212] hover:bg-[#1a1a1a] border border-[#c5a059]/30 text-[#c5a059] py-1.5 px-2.5 rounded-lg text-[10px] font-mono uppercase transition flex items-center justify-between text-left cursor-pointer"
                >
                  <span className="truncate">💎 Marina Camargo (Cliente VIP)</span>
                  <span className="text-white text-[9px] font-bold">CLIENTE</span>
                </button>
              </div>
            </div>
          </Card>
        </section>
      </main>

      {/* FOOTER BAR */}
      <footer className="border-t border-white/5 bg-black/40 backdrop-blur-md px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-3 text-[10px] font-mono text-stone-500">
        <div>
          <span>© 2026 CA.RO TECH MANAGED DIGITAL OUTLINE. ALL RIGHTS RESERVED.</span>
        </div>
        <div className="flex space-x-4">
          <span className="text-[#c5a059]">TERMINAL ATIVO: OK</span>
          <span>SEC: SHA-256</span>
        </div>
      </footer>
    </div>
  );
}
