import React, { useMemo, useState } from 'react';
import { StaffUser } from '../types';
import { getCompany, saveCompany, CompanyProfile } from '../data/company';
import {
  Terminal, Database, Users, Palette, DownloadCloud, UploadCloud,
  AlertTriangle, LogOut, Shield, Save, Trash2, Plus, RefreshCw,
  CheckCircle, Activity, HardDrive, Eye
} from 'lucide-react';

interface DevDataset {
  label: string;
  value: unknown;
  set: (v: unknown) => void;
}

interface DevPortalProps {
  loggedStaff: StaffUser;
  datasets: Record<string, DevDataset>;
  onChangeProfile: (p: 'admin' | 'client' | 'blueprint' | 'developer') => void;
  onLogout: () => void;
  onResetAll: () => void;
}

type DevTab = 'overview' | 'data' | 'users' | 'identity' | 'backup' | 'danger';

const PERMISSION_KEYS = ['dashboard', 'crm', 'services', 'quotes', 'orders', 'calendar', 'finance', 'permissions'] as const;

const emptyPermissions = () => PERMISSION_KEYS.reduce((acc, k) => ({ ...acc, [k]: true }), {} as StaffUser['permissions']);

function countOf(v: unknown): number {
  return Array.isArray(v) ? v.length : (v && typeof v === 'object' ? Object.keys(v).length : 0);
}

function storageBytes(): number {
  let total = 0;
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key) total += key.length + (localStorage.getItem(key)?.length || 0);
  }
  return total;
}

export default function DevPortal({ loggedStaff, datasets, onChangeProfile, onLogout, onResetAll }: DevPortalProps) {
  const [tab, setTab] = useState<DevTab>('overview');
  const keys = useMemo(() => Object.keys(datasets), [datasets]);

  // ---- Data console ----
  const [activeKey, setActiveKey] = useState<string>(keys[0]);
  const [draft, setDraft] = useState<string>(() => JSON.stringify(datasets[keys[0]]?.value ?? null, null, 2));
  const [dataMsg, setDataMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const loadKey = (k: string) => {
    setActiveKey(k);
    setDraft(JSON.stringify(datasets[k]?.value ?? null, null, 2));
    setDataMsg(null);
  };

  const saveDraft = () => {
    try {
      const parsed = JSON.parse(draft);
      datasets[activeKey].set(parsed);
      setDataMsg({ type: 'ok', text: `"${datasets[activeKey].label}" salvo e aplicado em tempo real.` });
    } catch (e) {
      setDataMsg({ type: 'err', text: 'JSON inválido: ' + (e as Error).message });
    }
  };

  // ---- Backup ----
  const [importText, setImportText] = useState('');
  const [backupMsg, setBackupMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const exportBackup = () => {
    const dump: Record<string, unknown> = {};
    keys.forEach(k => { dump[k] = datasets[k].value; });
    const blob = new Blob([JSON.stringify(dump, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `caro-tech-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importBackup = () => {
    try {
      const parsed = JSON.parse(importText);
      let applied = 0;
      keys.forEach(k => {
        if (parsed[k] !== undefined) { datasets[k].set(parsed[k]); applied++; }
      });
      setBackupMsg({ type: 'ok', text: `${applied} conjunto(s) restaurado(s) com sucesso.` });
    } catch (e) {
      setBackupMsg({ type: 'err', text: 'Backup inválido: ' + (e as Error).message });
    }
  };

  // ---- Identity / company profile ----
  const [company, setCompany] = useState<CompanyProfile>(() => getCompany());
  const [identityMsg, setIdentityMsg] = useState<string | null>(null);
  const patchCompany = (patch: Partial<CompanyProfile>) => setCompany(prev => ({ ...prev, ...patch }));
  const onLogoFile = (file?: File) => {
    if (!file) return;
    if (file.size > 600_000) { setIdentityMsg('Logo muito grande (máx ~600 KB). Use uma imagem menor.'); return; }
    const reader = new FileReader();
    reader.onload = () => patchCompany({ logoDataUrl: String(reader.result) });
    reader.readAsDataURL(file);
  };
  const saveIdentity = () => {
    saveCompany(company);
    document.title = `${company.name} | GESTÃO`;
    setIdentityMsg('Dados da empresa salvos. Já aparecem nos PDFs de orçamento.');
  };

  // ---- Users ----
  const staff = (datasets.caro_staff?.value as StaffUser[]) || [];
  const setStaff = datasets.caro_staff?.set;
  const updateStaff = (next: StaffUser[]) => setStaff?.(next);

  const addStaff = () => {
    if (staff.length >= 4) { alert('Limite de 4 usuários atingido no plano.'); return; }
    const newUser: StaffUser = {
      id: 'st-' + Math.random().toString(36).slice(2, 8),
      name: 'Novo Usuário',
      email: '',
      login: 'usuario' + (staff.length + 1),
      password: 'trocar123',
      role: 'employee',
      status: 'Ativo',
      permissions: emptyPermissions(),
    };
    updateStaff([...staff, newUser]);
  };

  const patchStaff = (id: string, patch: Partial<StaffUser>) => {
    updateStaff(staff.map(u => (u.id === id ? { ...u, ...patch } : u)));
  };
  const patchPerm = (id: string, key: keyof StaffUser['permissions'], val: boolean) => {
    updateStaff(staff.map(u => (u.id === id ? { ...u, permissions: { ...u.permissions, [key]: val } } : u)));
  };
  const removeStaff = (id: string) => {
    if (staff.length <= 1) { alert('Não é possível remover o último usuário.'); return; }
    if (confirm('Remover este usuário permanentemente?')) updateStaff(staff.filter(u => u.id !== id));
  };

  const tabs: { id: DevTab; label: string; icon: React.ElementType }[] = [
    { id: 'overview', label: 'Visão Geral', icon: Activity },
    { id: 'data', label: 'Dados', icon: Database },
    { id: 'users', label: 'Usuários & Acessos', icon: Users },
    { id: 'identity', label: 'Identidade', icon: Palette },
    { id: 'backup', label: 'Backup', icon: DownloadCloud },
    { id: 'danger', label: 'Zona de Perigo', icon: AlertTriangle },
  ];

  return (
    <div className="min-h-screen h-screen overflow-hidden bg-[#070707] text-stone-200 flex flex-col font-sans">
      {/* TOP BAR */}
      <header className="border-b border-[#c5a059]/15 bg-black/60 backdrop-blur px-5 py-3 flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-[#c5a059]/10 border border-[#c5a059]/30">
            <Terminal className="w-5 h-5 text-[#c5a059]" />
          </div>
          <div>
            <h1 className="font-mono text-sm tracking-wider text-white font-semibold">PAINEL DO DESENVOLVEDOR</h1>
            <p className="text-[10px] font-mono text-stone-500 tracking-widest">CA.RO TECH | GESTÃO · CONSOLE DE CONTROLE</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden sm:flex items-center gap-1.5 text-[10px] font-mono text-emerald-400 px-2.5 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> {loggedStaff.login}
          </span>
          <button onClick={() => onChangeProfile('admin')} className="flex items-center gap-1.5 text-[11px] font-mono px-3 py-1.5 rounded-lg bg-white text-black font-bold hover:bg-stone-200 transition cursor-pointer">
            <Shield className="w-3.5 h-3.5" /> Entrar como Admin
          </button>
          <button onClick={onLogout} className="flex items-center gap-1.5 text-[11px] font-mono px-3 py-1.5 rounded-lg border border-white/10 text-stone-300 hover:bg-white/5 transition cursor-pointer">
            <LogOut className="w-3.5 h-3.5" /> Sair
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* SIDEBAR */}
        <nav className="w-52 shrink-0 border-r border-white/5 bg-black/40 p-3 space-y-1 overflow-y-auto">
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-mono tracking-wide transition cursor-pointer text-left ${
                tab === t.id
                  ? t.id === 'danger' ? 'bg-red-500/15 text-red-300 border border-red-500/30' : 'bg-[#c5a059]/15 text-[#c5a059] border border-[#c5a059]/30'
                  : 'text-stone-400 hover:bg-white/5 hover:text-white border border-transparent'
              }`}
            >
              <t.icon className="w-4 h-4 shrink-0" /> {t.label}
            </button>
          ))}
        </nav>

        {/* CONTENT */}
        <main className="flex-1 overflow-y-auto p-5 md:p-7">
          {/* OVERVIEW */}
          {tab === 'overview' && (
            <div className="space-y-6 max-w-4xl">
              <div>
                <h2 className="text-lg font-serif text-white">Visão Geral do Sistema</h2>
                <p className="text-xs text-stone-500 mt-1">Estado em tempo real de todos os módulos persistidos no dispositivo.</p>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {keys.map(k => (
                  <div key={k} className="bg-[#0f0f0f] border border-white/5 rounded-xl p-4">
                    <p className="text-[10px] font-mono uppercase tracking-wider text-stone-500">{datasets[k].label}</p>
                    <p className="text-2xl font-serif text-[#c5a059] mt-1">{countOf(datasets[k].value)}</p>
                    <p className="text-[9px] font-mono text-stone-600 mt-0.5">{k}</p>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="bg-[#0f0f0f] border border-white/5 rounded-xl p-4 flex items-center gap-3">
                  <HardDrive className="w-7 h-7 text-emerald-400" />
                  <div>
                    <p className="text-[10px] font-mono uppercase text-stone-500">Armazenamento</p>
                    <p className="text-lg font-serif text-white">{(storageBytes() / 1024).toFixed(1)} KB</p>
                  </div>
                </div>
                <div className="bg-[#0f0f0f] border border-white/5 rounded-xl p-4 flex items-center gap-3">
                  <Users className="w-7 h-7 text-[#c5a059]" />
                  <div>
                    <p className="text-[10px] font-mono uppercase text-stone-500">Usuários ativos</p>
                    <p className="text-lg font-serif text-white">{staff.filter(u => u.status === 'Ativo').length}</p>
                  </div>
                </div>
                <div className="bg-[#0f0f0f] border border-white/5 rounded-xl p-4 flex items-center gap-3">
                  <CheckCircle className="w-7 h-7 text-emerald-400" />
                  <div>
                    <p className="text-[10px] font-mono uppercase text-stone-500">Persistência</p>
                    <p className="text-lg font-serif text-white">localStorage</p>
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 pt-2">
                <button onClick={() => onChangeProfile('client')} className="flex items-center gap-1.5 text-[11px] font-mono px-3 py-2 rounded-lg border border-white/10 text-stone-300 hover:bg-white/5 transition cursor-pointer"><Eye className="w-3.5 h-3.5" /> Ver Portal do Cliente</button>
                <button onClick={() => onChangeProfile('blueprint')} className="flex items-center gap-1.5 text-[11px] font-mono px-3 py-2 rounded-lg border border-white/10 text-stone-300 hover:bg-white/5 transition cursor-pointer"><Eye className="w-3.5 h-3.5" /> Ver Especificações</button>
              </div>
            </div>
          )}

          {/* DATA CONSOLE */}
          {tab === 'data' && (
            <div className="space-y-4 max-w-5xl">
              <div>
                <h2 className="text-lg font-serif text-white">Editor de Dados</h2>
                <p className="text-xs text-stone-500 mt-1">Edite qualquer entidade em JSON puro. Ao salvar, a alteração é aplicada e persistida na hora.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {keys.map(k => (
                  <button key={k} onClick={() => loadKey(k)} className={`text-[11px] font-mono px-3 py-1.5 rounded-lg border transition cursor-pointer ${activeKey === k ? 'bg-[#c5a059] text-black border-[#c5a059] font-bold' : 'border-white/10 text-stone-400 hover:bg-white/5'}`}>
                    {datasets[k].label} <span className="opacity-60">({countOf(datasets[k].value)})</span>
                  </button>
                ))}
              </div>
              <textarea
                value={draft}
                onChange={e => setDraft(e.target.value)}
                spellCheck={false}
                className="w-full h-[52vh] bg-[#0b0b0b] border border-white/10 rounded-xl p-4 font-mono text-[11px] text-emerald-200/90 leading-relaxed focus:outline-none focus:border-[#c5a059] resize-none"
              />
              {dataMsg && (
                <div className={`text-xs p-3 rounded-lg font-mono ${dataMsg.type === 'ok' ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20' : 'bg-red-500/10 text-red-300 border border-red-500/20'}`}>{dataMsg.text}</div>
              )}
              <div className="flex gap-2">
                <button onClick={saveDraft} className="flex items-center gap-2 text-xs font-mono font-bold px-4 py-2.5 rounded-lg bg-[#c5a059] text-black hover:bg-[#d4b06a] transition cursor-pointer"><Save className="w-4 h-4" /> Salvar e Aplicar</button>
                <button onClick={() => loadKey(activeKey)} className="flex items-center gap-2 text-xs font-mono px-4 py-2.5 rounded-lg border border-white/10 text-stone-300 hover:bg-white/5 transition cursor-pointer"><RefreshCw className="w-4 h-4" /> Recarregar</button>
              </div>
            </div>
          )}

          {/* USERS */}
          {tab === 'users' && (
            <div className="space-y-4 max-w-5xl">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-serif text-white">Usuários & Acessos</h2>
                  <p className="text-xs text-stone-500 mt-1">Crie contas, defina login/senha, papel e permissões por módulo.</p>
                </div>
                <button onClick={addStaff} className="flex items-center gap-1.5 text-[11px] font-mono font-bold px-3 py-2 rounded-lg bg-[#c5a059] text-black hover:bg-[#d4b06a] transition cursor-pointer"><Plus className="w-3.5 h-3.5" /> Novo Usuário</button>
              </div>
              <div className="space-y-3">
                {staff.map(u => (
                  <div key={u.id} className="bg-[#0f0f0f] border border-white/5 rounded-xl p-4 space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2">
                      <Field label="Nome" value={u.name} onChange={v => patchStaff(u.id, { name: v })} />
                      <Field label="Login" value={u.login} onChange={v => patchStaff(u.id, { login: v })} />
                      <Field label="Senha" value={u.password || ''} onChange={v => patchStaff(u.id, { password: v })} />
                      <div>
                        <label className="block text-[9px] uppercase font-mono tracking-wider text-stone-500 mb-1">Papel</label>
                        <select value={u.role} onChange={e => patchStaff(u.id, { role: e.target.value as StaffUser['role'] })} className="w-full bg-[#121212] border border-white/10 rounded-lg text-xs py-2 px-2 text-white focus:outline-none focus:border-[#c5a059]">
                          <option value="admin">admin</option>
                          <option value="employee">employee</option>
                          <option value="developer">developer</option>
                        </select>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {PERMISSION_KEYS.map(pk => (
                        <button key={pk} onClick={() => patchPerm(u.id, pk, !u.permissions[pk])} className={`text-[10px] font-mono px-2 py-1 rounded-md border transition cursor-pointer ${u.permissions[pk] ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' : 'bg-white/5 text-stone-500 border-white/10'}`}>{pk}</button>
                      ))}
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <button onClick={() => patchStaff(u.id, { status: u.status === 'Ativo' ? 'Inativo' : 'Ativo' })} className={`text-[10px] font-mono px-2.5 py-1 rounded-md border cursor-pointer ${u.status === 'Ativo' ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20' : 'bg-red-500/10 text-red-300 border-red-500/20'}`}>{u.status}</button>
                      <button onClick={() => removeStaff(u.id)} className="flex items-center gap-1 text-[10px] font-mono text-red-400 hover:text-red-300 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /> Remover</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* IDENTITY / COMPANY */}
          {tab === 'identity' && (
            <div className="space-y-5 max-w-2xl">
              <div>
                <h2 className="text-lg font-serif text-white">Dados da Empresa / Gestor</h2>
                <p className="text-xs text-stone-500 mt-1">Aparecem no cabeçalho dos PDFs de orçamento e nas mensagens de WhatsApp.</p>
              </div>

              {/* Logo */}
              <div className="flex items-center gap-4 bg-[#0f0f0f] border border-white/5 rounded-xl p-4">
                {company.logoDataUrl ? (
                  <img src={company.logoDataUrl} alt="Logo" className="h-20 w-20 object-contain rounded-lg bg-white/5 p-1" />
                ) : (
                  <div className="h-20 w-20 rounded-lg flex items-center justify-center text-2xl font-serif font-bold" style={{ background: company.accent, color: '#000' }}>
                    {company.name.slice(0, 2).toUpperCase() || 'CA'}
                  </div>
                )}
                <div className="space-y-2">
                  <label className="inline-flex items-center gap-2 text-[11px] font-mono px-3 py-2 rounded-lg bg-[#c5a059] text-black font-bold cursor-pointer hover:bg-[#d4b06a]">
                    <UploadCloud className="w-4 h-4" /> Enviar logo
                    <input type="file" accept="image/*" className="hidden" onChange={e => onLogoFile(e.target.files?.[0])} />
                  </label>
                  {company.logoDataUrl && (
                    <button onClick={() => patchCompany({ logoDataUrl: '' })} className="block text-[10px] font-mono text-red-400 hover:text-red-300 cursor-pointer">Remover logo</button>
                  )}
                  <p className="text-[9px] font-mono text-stone-600">PNG/JPG até ~600 KB. Sem logo, usamos as iniciais.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <Field label="Nome da empresa / gestor" value={company.name} onChange={v => patchCompany({ name: v })} />
                <Field label="CNPJ / CPF" value={company.document} onChange={v => patchCompany({ document: v })} />
                <Field label="Telefone / WhatsApp" value={company.phone} onChange={v => patchCompany({ phone: v })} />
                <Field label="E-mail" value={company.email} onChange={v => patchCompany({ email: v })} />
                <Field label="Endereço" value={company.address} onChange={v => patchCompany({ address: v })} />
                <Field label="Cidade / UF" value={company.city} onChange={v => patchCompany({ city: v })} />
                <Field label="Site" value={company.website} onChange={v => patchCompany({ website: v })} />
                <div>
                  <label className="block text-[9px] uppercase font-mono tracking-wider text-stone-500 mb-1">Cor de destaque</label>
                  <div className="flex items-center gap-2">
                    <input type="color" value={company.accent} onChange={e => patchCompany({ accent: e.target.value })} className="h-9 w-12 bg-transparent border border-white/10 rounded cursor-pointer" />
                    <input value={company.accent} onChange={e => patchCompany({ accent: e.target.value })} className="flex-1 bg-[#121212] border border-white/10 rounded-lg text-xs py-2 px-2.5 text-white focus:outline-none focus:border-[#c5a059]" />
                  </div>
                </div>
              </div>

              {identityMsg && <div className="text-xs p-3 rounded-lg font-mono bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">{identityMsg}</div>}
              <button onClick={saveIdentity} className="flex items-center gap-2 text-xs font-mono font-bold px-4 py-2.5 rounded-lg bg-[#c5a059] text-black hover:bg-[#d4b06a] transition cursor-pointer"><Save className="w-4 h-4" /> Salvar Dados da Empresa</button>
            </div>
          )}

          {/* BACKUP */}
          {tab === 'backup' && (
            <div className="space-y-5 max-w-2xl">
              <div>
                <h2 className="text-lg font-serif text-white">Backup & Restauração</h2>
                <p className="text-xs text-stone-500 mt-1">Exporte um snapshot completo ou restaure a partir de um arquivo JSON.</p>
              </div>
              <button onClick={exportBackup} className="flex items-center gap-2 text-xs font-mono font-bold px-4 py-2.5 rounded-lg bg-[#c5a059] text-black hover:bg-[#d4b06a] transition cursor-pointer"><DownloadCloud className="w-4 h-4" /> Exportar Backup Completo (.json)</button>
              <div className="space-y-2 pt-2">
                <label className="block text-[9px] uppercase font-mono tracking-wider text-stone-500">Restaurar a partir de JSON</label>
                <textarea value={importText} onChange={e => setImportText(e.target.value)} spellCheck={false} placeholder='Cole aqui o conteúdo do arquivo de backup…' className="w-full h-44 bg-[#0b0b0b] border border-white/10 rounded-xl p-3 font-mono text-[11px] text-stone-300 focus:outline-none focus:border-[#c5a059] resize-none" />
                {backupMsg && <div className={`text-xs p-3 rounded-lg font-mono ${backupMsg.type === 'ok' ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20' : 'bg-red-500/10 text-red-300 border border-red-500/20'}`}>{backupMsg.text}</div>}
                <button onClick={importBackup} disabled={!importText.trim()} className="flex items-center gap-2 text-xs font-mono px-4 py-2.5 rounded-lg border border-white/10 text-stone-300 hover:bg-white/5 transition cursor-pointer disabled:opacity-40"><UploadCloud className="w-4 h-4" /> Restaurar Backup</button>
              </div>
            </div>
          )}

          {/* DANGER */}
          {tab === 'danger' && (
            <div className="space-y-4 max-w-xl">
              <div>
                <h2 className="text-lg font-serif text-red-300">Zona de Perigo</h2>
                <p className="text-xs text-stone-500 mt-1">Ações destrutivas. Não há desfazer.</p>
              </div>
              <div className="bg-red-950/20 border border-red-900/40 rounded-xl p-5 space-y-3">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm text-red-200 font-semibold">Redefinir tudo para os dados de fábrica</p>
                    <p className="text-xs text-red-300/70 mt-1">Apaga clientes, orçamentos, ordens, financeiro e conversas criados neste dispositivo, voltando aos dados iniciais.</p>
                  </div>
                </div>
                <button onClick={onResetAll} className="flex items-center gap-2 text-xs font-mono font-bold px-4 py-2.5 rounded-lg bg-red-600 text-white hover:bg-red-500 transition cursor-pointer"><Trash2 className="w-4 h-4" /> Redefinir para Fábrica</button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label className="block text-[9px] uppercase font-mono tracking-wider text-stone-500 mb-1">{label}</label>
      <input value={value} onChange={e => onChange(e.target.value)} className="w-full bg-[#121212] border border-white/10 rounded-lg text-xs py-2 px-2.5 text-white focus:outline-none focus:border-[#c5a059]" />
    </div>
  );
}
