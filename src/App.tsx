/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Client, Service, Quote, ServiceOrder, RecurrenceSetting, ChatMessage, ChatThread, FinanceRecord, StaffUser } from './types';
import { 
  INITIAL_CLIENTS, INITIAL_SERVICES, INITIAL_QUOTES, INITIAL_SERVICE_ORDERS, 
  INITIAL_RECURRENCES, INITIAL_FINANCE, INITIAL_CHAT_THREADS, INITIAL_CHAT_MESSAGES,
  INITIAL_STAFF_USERS
} from './data/mockData';
import { loadAll, saveKey, getToken, clearToken } from './data/store';
import { Card, PremiumBadge, LuxuryLogo } from './components/Aesthetics';
import AdminPortal from './components/AdminPortal';
import ClientPortal from './components/ClientPortal';
import BlueprintPortal from './components/BlueprintPortal';
import LoginPortal from './components/LoginPortal';
import ClientLogin from './components/ClientLogin';
import Pricing from './components/Pricing';
import DevPortal from './components/DevPortal';
import { Sliders, CheckCircle, Flame, Sparkles } from 'lucide-react';

// Seed guard: ao subir uma nova "fábrica" (app zerado), limpa dados operacionais
// antigos que possam estar no navegador, garantindo que todos vejam o estado limpo.
// Acesso do cliente via QR code: URL com ?app=cliente abre o login por CPF
const CLIENT_ACCESS_MODE =
  typeof window !== 'undefined' &&
  (new URLSearchParams(window.location.search).get('app') === 'cliente' ||
    window.location.hash.replace('#', '') === 'cliente');

// Página pública de planos: ?planos ou #planos
const PRICING_MODE =
  typeof window !== 'undefined' &&
  (new URLSearchParams(window.location.search).get('planos') !== null ||
    new URLSearchParams(window.location.search).get('app') === 'planos' ||
    window.location.hash.replace('#', '') === 'planos');

const SEED_VERSION = '2026-06-08-zero';
if (typeof window !== 'undefined' && localStorage.getItem('caro_seed_version') !== SEED_VERSION) {
  [
    'caro_clients', 'caro_services', 'caro_quotes', 'caro_orders',
    'caro_recurrences', 'caro_finance', 'caro_chat_threads',
    'caro_chat_messages', 'caro_staff',
  ].forEach(k => localStorage.removeItem(k));
  localStorage.setItem('caro_seed_version', SEED_VERSION);
}

export default function App() {
  // 1. Dynamic staff accounts and session state engines
  const [staffUsers, setStaffUsers] = useState<StaffUser[]>(() => {
    const saved = localStorage.getItem('caro_staff');
    return saved ? JSON.parse(saved) : INITIAL_STAFF_USERS;
  });

  const [loggedStaff, setLoggedStaff] = useState<StaffUser | null>(() => {
    const saved = localStorage.getItem('caro_logged_staff');
    return saved ? JSON.parse(saved) : null;
  });

  const [loggedClient, setLoggedClient] = useState<Client | null>(() => {
    const saved = localStorage.getItem('caro_logged_client');
    return saved ? JSON.parse(saved) : null;
  });

  // Profiles switcher: 'admin' (Internal), 'client' (Customer portal), 'blueprint' (Specs), 'developer' (Dev console)
  const [profile, setProfile] = useState<'admin' | 'client' | 'blueprint' | 'developer'>(() => {
    if (localStorage.getItem('caro_logged_client')) return 'client';
    const savedStaff = localStorage.getItem('caro_logged_staff');
    if (savedStaff) {
      try {
        if (JSON.parse(savedStaff)?.role === 'developer') return 'developer';
      } catch { /* ignore */ }
    }
    return 'admin';
  });

  // Synchronized persistent global state engines via Local Storage
  const [clients, setClients] = useState<Client[]>(() => {
    const saved = localStorage.getItem('caro_clients');
    return saved ? JSON.parse(saved) : INITIAL_CLIENTS;
  });

  const [services, setServices] = useState<Service[]>(() => {
    const saved = localStorage.getItem('caro_services');
    return saved ? JSON.parse(saved) : INITIAL_SERVICES;
  });

  const [quotes, setQuotes] = useState<Quote[]>(() => {
    const saved = localStorage.getItem('caro_quotes');
    return saved ? JSON.parse(saved) : INITIAL_QUOTES;
  });

  const [serviceOrders, setServiceOrders] = useState<ServiceOrder[]>(() => {
    const saved = localStorage.getItem('caro_orders');
    return saved ? JSON.parse(saved) : INITIAL_SERVICE_ORDERS;
  });

  const [recurrences, setRecurrences] = useState<RecurrenceSetting[]>(() => {
    const saved = localStorage.getItem('caro_recurrences');
    return saved ? JSON.parse(saved) : INITIAL_RECURRENCES;
  });

  const [finances, setFinances] = useState<FinanceRecord[]>(() => {
    const saved = localStorage.getItem('caro_finance');
    return saved ? JSON.parse(saved) : INITIAL_FINANCE;
  });

  const [chatThreads, setChatThreads] = useState<ChatThread[]>(() => {
    const saved = localStorage.getItem('caro_chat_threads');
    return saved ? JSON.parse(saved) : INITIAL_CHAT_THREADS;
  });

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem('caro_chat_messages');
    return saved ? JSON.parse(saved) : INITIAL_CHAT_MESSAGES;
  });

  const [activeChatClientId, setActiveChatClientId] = useState<string | null>('cli-1');

  // Estado de carga do banco (Neon). Enquanto false, mostra splash.
  const [loaded, setLoaded] = useState(false);
  // Última versão sincronizada de cada coleção (evita regravação em eco e clobber)
  const syncedRef = useRef<Record<string, string>>({});

  // Aplica dados vindos do servidor ao estado local (só o que mudou)
  const applyServerData = (data: any) => {
    const setters: Record<string, (v: any) => void> = {
      caro_clients: setClients, caro_services: setServices, caro_quotes: setQuotes,
      caro_orders: setServiceOrders, caro_recurrences: setRecurrences, caro_finance: setFinances,
      caro_chat_threads: setChatThreads, caro_chat_messages: setChatMessages, caro_staff: setStaffUsers,
    };
    Object.keys(setters).forEach(key => {
      const v = data?.[key];
      if (v === undefined || v === null) return;
      const json = JSON.stringify(v);
      if (syncedRef.current[key] !== json) {
        syncedRef.current[key] = json;        // marca como sincronizado ANTES do setState (evita eco)
        setters[key](v);
        try { localStorage.setItem(key, json); } catch { /* ignore */ }
      }
    });
    if (data?.caro_company) {
      const cj = JSON.stringify(data.caro_company);
      if (syncedRef.current['caro_company'] !== cj) {
        syncedRef.current['caro_company'] = cj;
        try { localStorage.setItem('caro_company', cj); } catch { /* ignore */ }
      }
    }
  };

  // Grava uma coleção no Neon apenas se ela realmente mudou
  const persist = (key: any, value: unknown) => {
    if (!loaded) return;
    const json = JSON.stringify(value);
    if (syncedRef.current[key] === json) return; // nada mudou
    syncedRef.current[key] = json;
    saveKey(key, value).catch(() => {});
  };

  // Busca os dados do banco (após login/com sessão). Semeia coleções ausentes.
  const hydrate = () => loadAll()
    .then(data => {
      applyServerData(data);
      if ((data as any).caro_company === undefined) {
        const lc = localStorage.getItem('caro_company');
        if (lc) { syncedRef.current['caro_company'] = lc; saveKey('caro_company' as any, JSON.parse(lc)).catch(() => {}); }
      }
    })
    .catch(() => { /* sessão inválida/offline: segue com o que tem */ });

  // Na montagem: só carrega se já houver sessão (token). Senão, força login.
  useEffect(() => {
    if (!getToken()) {
      setLoggedStaff(null);
      setLoggedClient(null);
      localStorage.removeItem('caro_logged_staff');
      localStorage.removeItem('caro_logged_client');
      setLoaded(true);
      return;
    }
    let cancelled = false;
    hydrate().finally(() => { if (!cancelled) setLoaded(true); });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sincronização viva: recarrega do banco ao focar a aba e a cada 20s
  useEffect(() => {
    if (!loaded) return;
    let busy = false;
    const refetch = () => {
      if (busy || document.hidden) return;
      busy = true;
      loadAll().then(d => applyServerData(d)).catch(() => {}).finally(() => { busy = false; });
    };
    window.addEventListener('focus', refetch);
    const iv = window.setInterval(refetch, 20000);
    return () => { window.removeEventListener('focus', refetch); window.clearInterval(iv); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded]);

  // Sessão de login fica local (por dispositivo)
  useEffect(() => {
    if (loggedStaff) localStorage.setItem('caro_logged_staff', JSON.stringify(loggedStaff));
    else localStorage.removeItem('caro_logged_staff');
  }, [loggedStaff]);

  useEffect(() => {
    if (loggedClient) localStorage.setItem('caro_logged_client', JSON.stringify(loggedClient));
    else localStorage.removeItem('caro_logged_client');
  }, [loggedClient]);

  // Coleções compartilhadas → Neon (só grava o que mudou, sem eco)
  useEffect(() => { persist('caro_staff', staffUsers); }, [staffUsers, loaded]);
  useEffect(() => { persist('caro_clients', clients); }, [clients, loaded]);
  useEffect(() => { persist('caro_services', services); }, [services, loaded]);
  useEffect(() => { persist('caro_quotes', quotes); }, [quotes, loaded]);
  useEffect(() => { persist('caro_orders', serviceOrders); }, [serviceOrders, loaded]);
  useEffect(() => { persist('caro_recurrences', recurrences); }, [recurrences, loaded]);
  useEffect(() => { persist('caro_finance', finances); }, [finances, loaded]);
  useEffect(() => { persist('caro_chat_threads', chatThreads); }, [chatThreads, loaded]);
  useEffect(() => { persist('caro_chat_messages', chatMessages); }, [chatMessages, loaded]);

  const MAX_USERS = 4;
  const handleAddStaffUser = (newUser: StaffUser) => {
    setStaffUsers(prev => (prev.length >= MAX_USERS ? prev : [...prev, newUser]));
  };

  const handleUpdateStaffUser = (updatedUser: StaffUser) => {
    setStaffUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
    if (loggedStaff && loggedStaff.id === updatedUser.id) {
      setLoggedStaff(updatedUser);
    }
  };

  const handleLogout = () => {
    setLoggedStaff(null);
    setLoggedClient(null);
    clearToken();
    syncedRef.current = {};
    localStorage.removeItem('caro_logged_staff');
    localStorage.removeItem('caro_logged_client');
  };

  // Operations state updaters
  const handleAddClient = (client: Client) => {
    setClients(prev => [...prev, client]);
  };

  const handleUpdateClient = (updatedCli: Client) => {
    setClients(prev => prev.map(c => c.id === updatedCli.id ? updatedCli : c));
  };

  const handleUpdateQuote = (updatedQuote: Quote) => {
    setQuotes(prev => prev.map(q => q.id === updatedQuote.id ? updatedQuote : q));
  };

  const handleUpdateServiceOrder = (updatedOS: ServiceOrder) => {
    setServiceOrders(prev => prev.map(os => os.id === updatedOS.id ? updatedOS : os));
  };

  const handleAddService = (srv: Service) => {
    setServices(prev => [...prev, srv]);
  };

  const handleAddQuote = (q: Quote) => {
    setQuotes(prev => [...prev, q]);
    
    // Auto-update or add new Chat Thread to trigger CRM action
    const currentMsg = `Uma nova proposta comercial (${q.id}) no valor de ${q.total.toLocaleString('pt-BR', {style:'currency', currency:'BRL'})} foi anexada ao seu perfil.`;
    setChatThreads(prev => {
      const idx = prev.findIndex(t => t.clientId === q.clientId);
      if (idx !== -1) {
        const copy = [...prev];
        copy[idx].lastMessage = currentMsg;
        copy[idx].lastTimestamp = new Date().toISOString();
        copy[idx].unreadCount += 1;
        copy[idx].status = 'Aguardando cliente';
        return copy;
      } else {
        return [...prev, {
          clientId: q.clientId,
          clientName: q.clientName,
          lastMessage: currentMsg,
          lastTimestamp: new Date().toISOString(),
          unreadCount: 1,
          status: 'Aguardando cliente',
          assignedStaff: 'Atendimento'
        }];
      }
    });

    setChatMessages(prev => [...prev, {
      id: `sys-quote-${Date.now()}`,
      clientId: q.clientId,
      sender: 'staff',
      senderName: 'Atendimento',
      message: currentMsg,
      timestamp: new Date().toISOString()
    }]);
  };

  const handleUpdateQuoteStatus = (quoteId: string, status: Quote['status']) => {
    setQuotes(prev => prev.map(q => q.id === quoteId ? { ...q, status } : q));
  };

  const handleAddServiceOrder = (so: ServiceOrder) => {
    setServiceOrders(prev => [so, ...prev]);
  };

  const handleUpdateServiceOrderStatus = (soId: string, status: ServiceOrder['status'], notes?: string) => {
    setServiceOrders(prev => prev.map(os => {
      if (os.id === soId) {
        const updatedNotes = notes !== undefined ? notes : os.technicalNotes;
        const completeOS = { ...os, status, technicalNotes: updatedNotes, updatedAt: new Date().toISOString() };
        
        // Log automatic recurrence setup when completed as "Finalizado"
        if (status === 'Finalizado') {
          // Check matching service suggested range
          const srv = services.find(s => s.id === os.serviceId);
          if (srv) {
            const nextRecurrenceDate = '2026-12-' + os.dateScheduled.split('-')[2]; // half year roughly
            const recurrence: RecurrenceSetting = {
              id: `REC-00${recurrences.length + 1}`,
              clientId: os.clientId,
              clientName: os.clientName,
              serviceId: os.serviceId,
              serviceName: os.serviceName,
              lastExecutionDate: os.dateScheduled,
              frequency: srv.suggestedRecurrence,
              nextSuggestedDate: nextRecurrenceDate,
              internalNotification: true,
              clientNotification: true,
              status: 'Agendado',
              responsibleStaff: os.responsibleStaff
            };
            setRecurrences(prevRecs => {
              if (!prevRecs.some(r => r.clientId === os.clientId && r.serviceId === os.serviceId)) {
                return [...prevRecs, recurrence];
              }
              return prevRecs;
            });
            
            // Add automatic congratulating message thanking the client on chat
            const sysCompletedMsg: ChatMessage = {
              id: `sys-completed-${Date.now()}`,
              clientId: os.clientId,
              sender: 'staff',
              senderName: 'Atendimento',
              message: `Ficamos extremamente honrados em servir! Comunicamos que o chamado técnico ${os.id} de "${os.serviceName}" foi finalizado com perfeição por nossa equipe de campo. Já programamos seu próximo lembrete de assepsia preventiva para ${nextRecurrenceDate}.`,
              timestamp: new Date().toISOString()
            };
            setChatMessages(prevMsgs => [...prevMsgs, sysCompletedMsg]);
          }
        }
        return completeOS;
      }
      return os;
    }));
  };

  const handleToggleChecklistItem = (soId: string, index: number) => {
    setServiceOrders(prev => prev.map(os => {
      if (os.id === soId) {
        const copyChecklist = [...os.checklist];
        copyChecklist[index].checked = !copyChecklist[index].checked;
        return { ...os, checklist: copyChecklist, updatedAt: new Date().toISOString() };
      }
      return os;
    }));
  };

  const handleUploadPhotos = (soId: string, type: 'before' | 'after', photoUrl: string) => {
    setServiceOrders(prev => prev.map(os => {
      if (os.id === soId) {
        return {
          ...os,
          photosBefore: type === 'before' ? [photoUrl, ...os.photosBefore] : os.photosBefore,
          photosAfter: type === 'after' ? [photoUrl, ...os.photosAfter] : os.photosAfter,
          updatedAt: new Date().toISOString()
        };
      }
      return os;
    }));
  };

  const handleCollectSignature = (soId: string, clientName: string) => {
    setServiceOrders(prev => prev.map(os => {
      if (os.id === soId) {
        return { ...os, clientSignature: clientName, updatedAt: new Date().toISOString() };
      }
      return os;
    }));
  };

  const handleAddFinanceRecord = (rec: FinanceRecord) => {
    setFinances(prev => [rec, ...prev]);
  };

  const handleUpdateFinanceRecord = (rec: FinanceRecord) => {
    setFinances(prev => prev.map(f => (f.id === rec.id ? rec : f)));
  };

  const handleDeleteFinanceRecord = (id: string) => {
    setFinances(prev => prev.filter(f => f.id !== id));
  };

  const handleUpdateFinanceStatus = (financeId: string, status: FinanceRecord['status'], method?: FinanceRecord['paymentMethod']) => {
    setFinances(prev => prev.map(f => {
      if (f.id === financeId) {
        return {
          ...f,
          status,
          paymentMethod: method || f.paymentMethod,
          paymentDate: new Date().toISOString().split('T')[0]
        };
      }
      return f;
    }));
  };

  const handleAddChatMessage = (msg: ChatMessage) => {
    setChatMessages(prev => [...prev, msg]);

    // Fast-sync Thread
    setChatThreads(prevThreads => {
      const idx = prevThreads.findIndex(t => t.clientId === msg.clientId);
      if (idx !== -1) {
        const copy = [...prevThreads];
        copy[idx].lastMessage = msg.message;
        copy[idx].lastTimestamp = msg.timestamp;
        if (msg.sender === 'client') {
          copy[idx].unreadCount += 1;
          copy[idx].status = 'Aguardando empresa';
        } else {
          copy[idx].unreadCount = 0;
          copy[idx].status = 'Aguardando cliente';
        }
        return copy;
      }
      return prevThreads;
    });
  };

  const resetAllSimSettings = () => {
    if(confirm('Tem certeza de que deseja redefinir o simulador para os dados padrão? Isso apagará todas as propostas e chamados criados localmente nesta máquina.')) {
      localStorage.clear();
      window.location.reload();
    }
  };

  // Página pública de planos (não precisa de login nem do banco)
  if (PRICING_MODE) {
    return <Pricing />;
  }

  // Splash enquanto carrega os dados do banco (Neon)
  if (!loaded) {
    return (
      <div className="min-h-screen bg-[#141821] flex flex-col items-center justify-center gap-5 text-stone-300">
        <LuxuryLogo />
        <div className="flex items-center gap-2 text-[10px] font-mono tracking-widest text-stone-500">
          <span className="w-1.5 h-1.5 rounded-full bg-[#c5a059] animate-pulse" />
          SINCRONIZANDO DADOS…
        </div>
      </div>
    );
  }

  // If neither matches: clientes (via QR) entram pelo CPF; equipe entra pelo login normal
  if (!loggedStaff && !loggedClient) {
    if (CLIENT_ACCESS_MODE) {
      return (
        <ClientLogin
          clients={clients}
          onLoginClient={(cl) => {
            setLoggedClient(cl);
            setProfile('client');
            setLoaded(false);
            hydrate().finally(() => setLoaded(true));
          }}
        />
      );
    }
    return (
      <LoginPortal
        services={services}
        clients={clients}
        staffUsers={staffUsers}
        onLoginStaff={(staff) => {
          setLoggedStaff(staff);
          setProfile(staff.role === 'developer' ? 'developer' : 'admin');
          setLoaded(false);
          hydrate().finally(() => setLoaded(true));
        }}
        onLoginClient={(cl) => {
          setLoggedClient(cl);
          setProfile('client');
          setLoaded(false);
          hydrate().finally(() => setLoaded(true));
        }}
        onEnterGuest={() => {
          const adminObj = staffUsers.find(u => u.role === 'admin') || staffUsers[0];
          setLoggedStaff(adminObj);
          setProfile('admin');
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#0d0d0d] text-[#e5e5e5] flex flex-col justify-between" id="ca-ro-prime-main-driver">
      
      {/* MAIN ACTIVE VIEW PORT LAYER */}
      <div className="flex-1 overflow-hidden" id="active-viewport">
        {profile === 'admin' && loggedStaff && (
          <AdminPortal
            clients={clients}
            services={services}
            quotes={quotes}
            serviceOrders={serviceOrders}
            recurrences={recurrences}
            chatThreads={chatThreads}
            finances={finances}
            chatMessages={chatMessages}
            onAddChatMessage={handleAddChatMessage}
            onAddClient={handleAddClient}
            onUpdateClient={handleUpdateClient}
            onAddService={handleAddService}
            onAddQuote={handleAddQuote}
            onUpdateQuote={handleUpdateQuote}
            onUpdateQuoteStatus={handleUpdateQuoteStatus}
            onAddServiceOrder={handleAddServiceOrder}
            onUpdateServiceOrder={handleUpdateServiceOrder}
            onUpdateServiceOrderStatus={handleUpdateServiceOrderStatus}
            onToggleChecklistItem={handleToggleChecklistItem}
            onUpdateFinanceStatus={handleUpdateFinanceStatus}
            onAddFinanceRecord={handleAddFinanceRecord}
            onUpdateFinanceRecord={handleUpdateFinanceRecord}
            onDeleteFinanceRecord={handleDeleteFinanceRecord}
            activeChatClientId={activeChatClientId}
            setActiveChatClientId={setActiveChatClientId}
            onChangeProfile={setProfile}
            loggedStaff={loggedStaff}
            staffUsers={staffUsers}
            onAddStaffUser={handleAddStaffUser}
            onUpdateStaffUser={handleUpdateStaffUser}
            onLogout={handleLogout}
          />
        )}

        {profile === 'client' && (
          <ClientPortal
            loggedClient={loggedClient}
            clients={clients}
            services={services}
            quotes={quotes}
            serviceOrders={serviceOrders}
            finances={finances}
            chatMessages={chatMessages}
            onAddQuote={handleAddQuote}
            onUpdateQuoteStatus={handleUpdateQuoteStatus}
            onAddServiceOrder={handleAddServiceOrder}
            onAddFinanceRecord={handleAddFinanceRecord}
            onAddChatMessage={handleAddChatMessage}
            onChangeProfile={setProfile}
            onLogout={handleLogout}
          />
        )}

        {profile === 'blueprint' && (
          <BlueprintPortal
            onChangeProfile={setProfile}
          />
        )}

        {profile === 'developer' && loggedStaff?.role === 'developer' && (
          <DevPortal
            loggedStaff={loggedStaff}
            datasets={{
              caro_clients: { label: 'Clientes (CRM)', value: clients, set: setClients as (v: unknown) => void },
              caro_services: { label: 'Serviços', value: services, set: setServices as (v: unknown) => void },
              caro_quotes: { label: 'Orçamentos', value: quotes, set: setQuotes as (v: unknown) => void },
              caro_orders: { label: 'Ordens de Serviço', value: serviceOrders, set: setServiceOrders as (v: unknown) => void },
              caro_recurrences: { label: 'Recorrências', value: recurrences, set: setRecurrences as (v: unknown) => void },
              caro_finance: { label: 'Financeiro', value: finances, set: setFinances as (v: unknown) => void },
              caro_chat_threads: { label: 'Conversas (Threads)', value: chatThreads, set: setChatThreads as (v: unknown) => void },
              caro_chat_messages: { label: 'Mensagens', value: chatMessages, set: setChatMessages as (v: unknown) => void },
              caro_staff: { label: 'Usuários / Equipe', value: staffUsers, set: setStaffUsers as (v: unknown) => void },
            }}
            onChangeProfile={setProfile}
            onLogout={handleLogout}
            onResetAll={resetAllSimSettings}
          />
        )}
      </div>
    </div>
  );
}
