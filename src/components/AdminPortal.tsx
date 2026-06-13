/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Client, Service, Quote, ServiceOrder, RecurrenceSetting, ChatMessage, ChatThread, FinanceRecord, StaffUser, ServiceOrderChecklistItem } from '../types';
import { Card, LuxuryButton, PremiumBadge, LUXURY_THEME } from './Aesthetics';
import { getCompany, saveCompany, CompanyProfile } from '../data/company';
import QRCode from 'qrcode';
import { QrCode } from 'lucide-react';
import AIAssistant from './AIAssistant';
import Tutorial from './Tutorial';
import { 
  Users, Briefcase, FileText, ClipboardList, Calendar, MessageSquare, DollarSign, BarChart3, 
  Plus, Search, HelpCircle, Check, ArrowRight, Download, Eye, Send, CheckCircle2, AlertTriangle, 
  X, MapPin, Phone, Mail, Clock, Shield, Award, Sparkles, Filter, ChevronRight, CheckSquare, Square, Menu,
  Sliders, Lock, Unlock, ShieldAlert, Edit, Trash2, Save, FileSpreadsheet,
  Settings, Building2, UploadCloud, Image as ImageIcon
} from 'lucide-react';

interface AdminPortalProps {
  clients: Client[];
  services: Service[];
  quotes: Quote[];
  serviceOrders: ServiceOrder[];
  recurrences: RecurrenceSetting[];
  chatThreads: ChatThread[];
  finances: FinanceRecord[];
  chatMessages: ChatMessage[];
  onAddChatMessage: (msg: ChatMessage) => void;
  onAddClient: (client: Client) => void;
  onUpdateClient: (client: Client) => void;
  onAddService: (service: Service) => void;
  onAddQuote: (quote: Quote) => void;
  onUpdateQuote: (quote: Quote) => void;
  onUpdateQuoteStatus: (quoteId: string, status: Quote['status']) => void;
  onAddServiceOrder: (so: ServiceOrder) => void;
  onUpdateServiceOrder: (so: ServiceOrder) => void;
  onUpdateServiceOrderStatus: (soId: string, status: ServiceOrder['status'], notes?: string) => void;
  onToggleChecklistItem: (soId: string, index: number) => void;
  onUpdateFinanceStatus: (financeId: string, status: FinanceRecord['status'], method?: FinanceRecord['paymentMethod']) => void;
  onAddFinanceRecord: (record: FinanceRecord) => void;
  onUpdateFinanceRecord: (record: FinanceRecord) => void;
  onDeleteFinanceRecord: (id: string) => void;
  activeChatClientId: string | null;
  setActiveChatClientId: (clientId: string | null) => void;
  onChangeProfile: (profile: 'admin' | 'employee' | 'client' | 'blueprint') => void;
  loggedStaff: StaffUser;
  staffUsers: StaffUser[];
  onAddStaffUser: (user: StaffUser) => void;
  onUpdateStaffUser: (user: StaffUser) => void;
  onLogout: () => void;
}

export default function AdminPortal({
  clients,
  services,
  quotes,
  serviceOrders,
  recurrences,
  chatThreads,
  finances,
  chatMessages,
  onAddChatMessage,
  onAddClient,
  onUpdateClient,
  onAddService,
  onAddQuote,
  onUpdateQuote,
  onUpdateQuoteStatus,
  onAddServiceOrder,
  onUpdateServiceOrder,
  onUpdateServiceOrderStatus,
  onToggleChecklistItem,
  onUpdateFinanceStatus,
  onAddFinanceRecord,
  onUpdateFinanceRecord,
  onDeleteFinanceRecord,
  activeChatClientId,
  setActiveChatClientId,
  onChangeProfile,
  loggedStaff,
  staffUsers,
  onAddStaffUser,
  onUpdateStaffUser,
  onLogout
}: AdminPortalProps) {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'crm' | 'messages' | 'services' | 'quotes' | 'orders' | 'calendar' | 'finance' | 'reports' | 'permissions' | 'settings' | 'about' | 'tutorial'>('dashboard');

  // Configurações da empresa (logo, foto, CNPJ, etc.)
  const [company, setCompany] = useState<CompanyProfile>(() => getCompany());
  const patchCompany = (patch: Partial<CompanyProfile>) => setCompany(prev => ({ ...prev, ...patch }));
  const handleCompanyImage = (field: 'logoDataUrl' | 'photoDataUrl', file?: File) => {
    if (!file) return;
    if (file.size > 800_000) { triggerToast('Imagem muito grande (máx ~800 KB). Use uma menor.', 'error'); return; }
    const reader = new FileReader();
    reader.onload = () => patchCompany({ [field]: String(reader.result) } as Partial<CompanyProfile>);
    reader.readAsDataURL(file);
  };
  const handleSaveCompany = () => {
    saveCompany(company);
    document.title = `${company.name} | GESTÃO`;
    triggerToast('Dados da empresa salvos! Já aparecem nos orçamentos.', 'success');
  };

  // QR code de acesso do cliente (login por CPF)
  const clientAccessUrl = (typeof window !== 'undefined' ? window.location.origin : 'https://gestao.carostudio.com.br') + '/?app=cliente';
  const [clientQr, setClientQr] = useState<string>('');
  useEffect(() => {
    QRCode.toDataURL(clientAccessUrl, { width: 480, margin: 1, color: { dark: '#141821', light: '#ffffff' } })
      .then(setClientQr)
      .catch(() => setClientQr(''));
  }, [clientAccessUrl]);
  const copyClientLink = () => {
    navigator.clipboard?.writeText(clientAccessUrl);
    triggerToast('Link do cliente copiado!', 'success');
  };
  const printClientQr = () => {
    const w = window.open('', '_blank');
    if (!w) return;
    w.document.write(`<html><head><title>Acesso do Cliente</title></head><body style="font-family:sans-serif;text-align:center;padding:40px;">
      <h2>${company.name || 'CA.RO TECH'}</h2>
      <p style="color:#555;">Aponte a câmera do celular para acessar seu portal</p>
      <img src="${clientQr}" style="width:300px;height:300px;" />
      <p style="font-size:12px;color:#888;">${clientAccessUrl}</p>
    </body></html>`);
    w.document.close();
    w.print();
  };

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);

  const triggerToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 5000);
  };
  
  // Search and selection states
  const [clientSearch, setClientSearch] = useState('');
  const [selectedClientId, setSelectedClientId] = useState<string | null>(clients[0]?.id || null);
  
  const [serviceSearch, setServiceSearch] = useState('');
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(services[0]?.id || null);

  const [quoteSearch, setQuoteSearch] = useState('');
  const [selectedQuoteId, setSelectedQuoteId] = useState<string | null>(null);

  const [osFilter, setOsFilter] = useState<string>('all');
  const [selectedOsId, setSelectedOsId] = useState<string | null>(null);

  // New item creators state
  const [isNewClientModalOpen, setIsNewClientModalOpen] = useState(false);
  const [isNewServiceModalOpen, setIsNewServiceModalOpen] = useState(false);
  const [isNewQuoteModalOpen, setIsNewQuoteModalOpen] = useState(false);
  const [isNewStaffModalOpen, setIsNewStaffModalOpen] = useState(false);

  // New staff form states
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffEmail, setNewStaffEmail] = useState('');
  const [newStaffPassword, setNewStaffPassword] = useState('');
  const [newStaffRole, setNewStaffRole] = useState<'admin' | 'employee'>('employee');

  // Form states
  const [newClient, setNewClient] = useState({
    name: '', document: '', phone: '', email: '', address: '', city: '',
    type: 'Premium' as Client['type'], responsibleStaff: '', notes: ''
  });
  
  const [newService, setNewService] = useState({
    name: '', category: '', description: '', basePrice: 0, estimatedCost: 0,
    standardDuration: '4h', suggestedRecurrence: 'A cada 6 meses', 
    checklistPreset: ['', ''], responsibleTeam: 'Equipe técnica', materialsNeeded: '', notes: ''
  });

  const [newQuote, setNewQuote] = useState({
    clientName: '',
    clientContact: '',
    items: [] as { serviceId: string; name: string; category: string; quantity: number; unitPrice: number }[],
    discount: 0,
    paymentMethod: 'PIX ou Boleto Bancário à Vista',
    executionTerm: 'Até 5 dias úteis pós-apreciação',
    notes: ''
  });

  const [simulationPdfQuote, setSimulationPdfQuote] = useState<Quote | null>(null);

  const [isEditClientModalOpen, setIsEditClientModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);

  const [isEditQuoteModalOpen, setIsEditQuoteModalOpen] = useState(false);
  const [editingQuote, setEditingQuote] = useState<Quote | null>(null);

  const [isEditOSModalOpen, setIsEditOSModalOpen] = useState(false);
  const [editingOS, setEditingOS] = useState<ServiceOrder | null>(null);

  const [isNewOSCalendarModalOpen, setIsNewOSCalendarModalOpen] = useState(false);
  const [newOSCalendar, setNewOSCalendar] = useState({
    clientId: '',
    serviceId: '',
    dateScheduled: new Date().toISOString().slice(0,10),
    timeRange: '13:00 às 17:00',
    location: '',
    technicalNotes: '',
    checklistText: 'Inspeção técnica geral\nVerificação de aterramento\nRelatório fotográfico final'
  });

  const [crmDirectChatMessage, setCrmDirectChatMessage] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  // IA assistente do admin (cadastrar/buscar/alterar clientes por comando)
  const [crmAiInput, setCrmAiInput] = useState('');
  const [crmAiLoading, setCrmAiLoading] = useState(false);
  const runCrmAi = async () => {
    if (!crmAiInput.trim() || crmAiLoading) return;
    setCrmAiLoading(true);
    try {
      const token = localStorage.getItem('caro_token') || '';
      const r = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'content-type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ mode: 'crm', company: getCompany().name, text: crmAiInput, clients: clients.map(c => ({ id: c.id, name: c.name, document: c.document })) }),
      });
      const d = await r.json();
      if (!r.ok) { triggerToast(d.error || 'IA indisponível.', 'error'); return; }
      if (d.action === 'create' && d.client?.name) {
        const phone = String(d.client.phone || '').trim();
        const nc: Client = {
          id: `cli-${Date.now()}`, name: String(d.client.name).trim(),
          document: String(d.client.document || '').trim(), phone, whatsapp: phone.replace(/\D/g, ''),
          email: String(d.client.email || '').trim(), address: String(d.client.address || '').trim(),
          city: String(d.client.city || '').trim(), type: 'Premium', responsibleStaff: '', notes: '', status: 'Ativo',
        };
        onAddClient(nc);
        triggerToast(d.reply || `Cliente "${nc.name}" cadastrado pela IA.`, 'success');
        setCrmAiInput('');
      } else if (d.action === 'update' && d.matchId) {
        const existing = clients.find(c => c.id === d.matchId);
        if (!existing) { triggerToast('Cliente não encontrado para alterar.', 'error'); return; }
        const changes = Object.fromEntries(Object.entries(d.client || {}).filter(([, v]) => v));
        const upd: any = { ...existing, ...changes };
        if (changes.phone) upd.whatsapp = String(changes.phone).replace(/\D/g, '');
        onUpdateClient(upd as Client);
        triggerToast(d.reply || `Cliente "${existing.name}" atualizado pela IA.`, 'success');
        setCrmAiInput('');
      } else if (d.action === 'search') {
        setClientSearch(d.query || crmAiInput);
        triggerToast(d.reply || `Buscando "${d.query || crmAiInput}".`, 'info');
        setCrmAiInput('');
      } else {
        triggerToast(d.reply || 'Não entendi — tente: "cadastrar cliente João, CPF..., telefone...".', 'info');
      }
    } catch { triggerToast('Falha ao falar com a IA.', 'error'); }
    finally { setCrmAiLoading(false); }
  };

  // ───────── Financeiro (gestão completa) ─────────
  const todayStr = new Date().toISOString().slice(0, 10);
  const curMonth = todayStr.slice(0, 7);
  const [finMonth, setFinMonth] = useState(curMonth);
  const [finType, setFinType] = useState<'all' | 'receber' | 'pagar'>('all');
  const [isFinanceModalOpen, setIsFinanceModalOpen] = useState(false);
  const [editingFinanceId, setEditingFinanceId] = useState<string | null>(null);
  const emptyFinForm = { type: 'pagar' as 'receber' | 'pagar', description: '', category: '', amount: '', dueDate: todayStr, status: 'Aguardando pagamento' as FinanceRecord['status'], paymentMethod: '' as string, recurring: false, clientName: '' };
  const [finForm, setFinForm] = useState(emptyFinForm);

  const finMonthOf = (f: FinanceRecord) => (f.status === 'Pago total' && f.paymentDate ? f.paymentDate : f.dueDate).slice(0, 7);
  const isOpen = (f: FinanceRecord) => f.status === 'Aguardando pagamento' || f.status === 'Pago parcial' || f.status === 'Vencido';
  const effStatus = (f: FinanceRecord): FinanceRecord['status'] => (isOpen(f) && f.dueDate < todayStr ? 'Vencido' : f.status);

  const finOfMonth = finances.filter(f => finMonthOf(f) === finMonth && (finType === 'all' || f.type === finType));
  const recebidoMes = finOfMonth.filter(f => f.type === 'receber' && f.status === 'Pago total').reduce((s, f) => s + f.amount, 0);
  const pagoMes = finOfMonth.filter(f => f.type === 'pagar' && f.status === 'Pago total').reduce((s, f) => s + f.amount, 0);
  const saldoMes = recebidoMes - pagoMes;
  const aReceberAberto = finances.filter(f => f.type === 'receber' && isOpen(f)).reduce((s, f) => s + f.amount, 0);
  const aPagarAberto = finances.filter(f => f.type === 'pagar' && isOpen(f)).reduce((s, f) => s + f.amount, 0);
  const vencidos = finances.filter(f => isOpen(f) && f.dueDate < todayStr);

  // Assistente IA global — contexto + execução de ações
  const getAssistantContext = () => ({
    clients: clients.length, quotes: quotes.length, orders: serviceOrders.length,
    recebidoMes, aReceber: aReceberAberto, aPagar: aPagarAberto, tab: activeTab,
  });
  const handleAssistantAction = (a: any): string => {
    if (a.type === 'create_client' && a.name) {
      const phone = String(a.phone || '').trim();
      const nc: Client = {
        id: `cli-${Date.now()}`, name: String(a.name).trim(), document: String(a.document || '').trim(),
        phone, whatsapp: phone.replace(/\D/g, ''), email: String(a.email || '').trim(),
        address: String(a.address || '').trim(), city: String(a.city || '').trim(),
        type: 'Premium', responsibleStaff: '', notes: '', status: 'Ativo',
      };
      onAddClient(nc);
      return `✓ Cliente "${nc.name}" cadastrado no CRM.`;
    }
    if (a.type === 'finance_entry' && a.description && a.amount) {
      const ftype = a.ftype === 'receber' ? 'receber' : 'pagar';
      const rec: FinanceRecord = {
        id: `FIN-${Date.now()}`, description: String(a.description), type: ftype,
        category: String(a.category || (ftype === 'receber' ? 'Receita' : 'Despesa')),
        amount: Number(a.amount) || 0, dueDate: a.dueDate || todayStr,
        status: a.status === 'Pago total' ? 'Pago total' : 'Aguardando pagamento',
        paymentDate: a.status === 'Pago total' ? todayStr : undefined,
        centerOfCost: ftype === 'receber' ? 'Receitas' : 'Despesas',
      };
      onAddFinanceRecord(rec);
      return `✓ ${ftype === 'receber' ? 'Receita' : 'Despesa'} de ${rec.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} lançada no financeiro.`;
    }
    if (a.type === 'search_client') { setClientSearch(String(a.query || '')); setActiveTab('crm'); return `🔎 Abrindo Clientes com a busca "${a.query || ''}".`; }
    if (a.type === 'navigate' && a.tab) { setActiveTab(a.tab); return `➡️ Abrindo "${a.tab}".`; }
    return '';
  };

  const openNewFinance = (type: 'receber' | 'pagar') => { setEditingFinanceId(null); setFinForm({ ...emptyFinForm, type, dueDate: todayStr }); setIsFinanceModalOpen(true); };
  const openEditFinance = (f: FinanceRecord) => {
    setEditingFinanceId(f.id);
    setFinForm({ type: f.type, description: f.description, category: f.category || '', amount: String(f.amount), dueDate: f.dueDate, status: f.status, paymentMethod: f.paymentMethod || '', recurring: !!f.recurring, clientName: f.clientName || '' });
    setIsFinanceModalOpen(true);
  };
  const saveFinance = () => {
    const amount = parseFloat(String(finForm.amount).replace(',', '.'));
    if (!finForm.description.trim() || !amount || amount <= 0) { triggerToast('Informe descrição e valor.', 'error'); return; }
    const base: FinanceRecord = {
      id: editingFinanceId || `FIN-${Date.now()}`,
      description: finForm.description.trim(),
      type: finForm.type,
      category: finForm.category.trim() || (finForm.type === 'receber' ? 'Receita' : 'Despesa'),
      amount,
      dueDate: finForm.dueDate,
      status: finForm.status,
      paymentMethod: (finForm.paymentMethod || undefined) as FinanceRecord['paymentMethod'],
      paymentDate: finForm.status === 'Pago total' ? todayStr : undefined,
      clientName: finForm.clientName.trim() || undefined,
      centerOfCost: finForm.type === 'receber' ? 'Receitas' : 'Despesas',
      recurring: finForm.recurring,
    };
    if (editingFinanceId) onUpdateFinanceRecord(base); else onAddFinanceRecord(base);
    setIsFinanceModalOpen(false);
    triggerToast(editingFinanceId ? 'Lançamento atualizado.' : 'Lançamento adicionado.', 'success');
  };
  const lancarRecorrentes = () => {
    const templates = finances.filter(f => f.recurring);
    let added = 0;
    templates.forEach(t => {
      const existsThisMonth = finances.some(f => f.recurring && f.description === t.description && f.dueDate.slice(0, 7) === finMonth);
      if (!existsThisMonth) {
        const day = t.dueDate.slice(8, 10);
        onAddFinanceRecord({ ...t, id: `FIN-${Date.now()}-${added}`, dueDate: `${finMonth}-${day}`, status: 'Aguardando pagamento', paymentDate: undefined, paymentMethod: undefined });
        added++;
      }
    });
    triggerToast(added ? `${added} lançamento(s) fixo(s) gerado(s) para ${finMonth}.` : 'Nada novo a lançar neste mês.', added ? 'success' : 'info');
  };

  // Recalculate Dashboard KPIs
  const totalFaturamento = finances
    .filter(f => f.type === 'receber' && f.status === 'Pago total')
    .reduce((sum, f) => sum + f.amount, 0);

  const contasAReceber = finances
    .filter(f => f.type === 'receber' && f.status === 'Aguardando pagamento')
    .reduce((sum, f) => sum + f.amount, 0);

  const contasAPagar = finances
    .filter(f => f.type === 'pagar' && f.status === 'Aguardando pagamento')
    .reduce((sum, f) => sum + f.amount, 0);

  const saldoPrevisto = totalFaturamento + contasAReceber - contasAPagar;

  const totalQuotes = quotes.length;
  const approvedQuotes = quotes.filter(q => q.status === 'Aprovado' || q.status === 'Convertido em OS').length;
  const quoteConversionRate = totalQuotes > 0 ? Math.round((approvedQuotes / totalQuotes) * 100) : 0;

  const ongoingServicesCount = serviceOrders.filter(o => 
    ['Em produção', 'Em deslocamento', 'Em execução', 'Em revisão'].includes(o.status)
  ).length;

  const delayedServicesCount = serviceOrders.filter(o => 
    o.status !== 'Finalizado' && o.status !== 'Entregue' && o.status !== 'Cancelado' &&
    new Date(o.dateScheduled) < new Date('2026-06-08')
  ).length;

  const activeClientsCount = clients.filter(c => c.status === 'Ativo').length;
  const pendingChatCount = chatThreads.reduce((sum, t) => sum + t.unreadCount, 0);

  // Calendar Day Selector — semana atual (dinâmica)
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const weekDays = (() => {
    const base = new Date();
    const monday = new Date(base);
    monday.setDate(base.getDate() - ((base.getDay() + 6) % 7));
    const names = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const iso = d.toISOString().slice(0, 10);
      return { day: names[i], num: iso.slice(8, 10), date: iso };
    });
  })();

  // Helper conversion for approved quotes
  const convertQuoteToOS = (quote: Quote) => {
    quote.items.forEach((item, index) => {
      const matchSrv = services.find(s => s.id === item.serviceId);
      const newOS: ServiceOrder = {
        id: `OS-2026-${1000 + serviceOrders.length + index + 1}`,
        quoteId: quote.id,
        clientId: quote.clientId,
        clientName: quote.clientName,
        clientAddress: clients.find(c => c.id === quote.clientId)?.address || 'Não cadastrado',
        serviceId: item.serviceId,
        serviceName: item.name,
        responsibleStaff: '',
        teamName: matchSrv?.responsibleTeam || 'Equipe Especialista',
        dateScheduled: new Date().toISOString().slice(0,10),
        timeRange: '13:00 às 17:00',
        estimatedDuration: matchSrv?.standardDuration || '4h',
        location: clients.find(c => c.id === quote.clientId)?.address || 'Endereço registrado',
        checklist: matchSrv?.checklistPreset.map(chk => ({ label: chk, checked: false })) || [],
        photosBefore: [],
        photosAfter: [],
        technicalNotes: '',
        status: 'Aguardando início',
        updatedAt: new Date().toISOString()
      };
      onAddServiceOrder(newOS);
    });

    onUpdateQuoteStatus(quote.id, 'Convertido em OS');

    const newFinance: FinanceRecord = {
      id: `FIN-2026-${100 + finances.length + 1}`,
      description: `OS decorrente do Orçamento ${quote.id}`,
      type: 'receber',
      category: quote.items[0]?.category || 'Serviços Faturados',
      amount: quote.total,
      dueDate: '2026-06-16',
      status: 'Aguardando pagamento',
      clientId: quote.clientId,
      clientName: quote.clientName,
      quoteId: quote.id,
      centerOfCost: 'Receitas'
    };
    onAddFinanceRecord(newFinance);
    
    triggerToast(`Sucesso! Orçamento Convertido. ${quote.items.length} Ordem(ns) de Serviço gerada(s) amigavelmente na agenda de 09/06. Faturamento registrado no Financeiro.`, 'success');
  };

  const handleCreateQuote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuote.clientName.trim() || newQuote.items.length === 0) {
      triggerToast('Informe o nome do cliente e adicione pelo menos um serviço.', 'error');
      return;
    }

    const subtotal = newQuote.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
    const total = Math.max(0, subtotal - newQuote.discount);
    const contact = newQuote.clientContact.trim();
    const isEmail = contact.includes('@');

    const generatedQuote: Quote = {
      id: `ORC-2026-${String(quotes.length + 1).padStart(3, '0')}`,
      clientId: '',
      clientName: newQuote.clientName.trim(),
      clientEmail: isEmail ? contact : '',
      clientPhone: !isEmail ? contact : '',
      items: newQuote.items.map((it, idx) => ({
        id: `item-${quotes.length}-${idx}`,
        serviceId: it.serviceId,
        name: it.name,
        category: it.category,
        quantity: it.quantity,
        unitPrice: it.unitPrice
      })),
      discount: Number(newQuote.discount),
      subtotal,
      total,
      validityDate: '2026-07-' + (10 + quotes.length),
      paymentMethod: newQuote.paymentMethod,
      executionTerm: newQuote.executionTerm,
      notes: newQuote.notes || 'Nenhuma observação comercial adicional.',
      status: 'Enviado',
      createdAt: '2026-06-08'
    };

    onAddQuote(generatedQuote);
    setIsNewQuoteModalOpen(false);
    setSimulationPdfQuote(generatedQuote);
    setNewQuote({
      clientName: '',
      clientContact: '',
      items: [],
      discount: 0,
      paymentMethod: 'PIX ou Boleto Bancário à Vista',
      executionTerm: 'Até 5 dias úteis pós-apreciação',
      notes: ''
    });
    triggerToast(`Orçamento ${generatedQuote.id} emitido. Gerando PDF…`, 'success');
  };

  const handleExportSimulated = (format: 'pdf' | 'csv' | 'excel', viewName: string) => {
    try {
      let csvContent = "\uFEFF"; // Byte Order Mark for Excel UTF-8 compatibility
      
      if (viewName === 'Livro de Caixa') {
        csvContent += "ID Transacao;Descricao;Tipo;Categoria;Vencimento;Valor;Metodo;Status\n";
        finances.forEach(f => {
          csvContent += `"${f.id}";"${f.description || ''}";"${f.type === 'receber' ? 'RECEITA' : 'DESPESA'}";"${f.category || ''}";"${f.dueDate || ''}";"${f.amount}";"${f.paymentMethod || ''}";"${f.status || ''}"\n`;
        });
      } else if (viewName === 'Clientes CRM') {
        csvContent += "ID;Nome;Documento;Cidade;Endereco;Tipo;Status\n";
        clients.forEach(c => {
          csvContent += `"${c.id}";"${c.name || ''}";"${c.document || ''}";"${c.city || ''}";"${c.address || ''}";"${c.type || ''}";"${c.status || ''}"\n`;
        });
      } else if (viewName === 'Orçamentos') {
        csvContent += "ID;Cliente;DataCriacao;Total;Status\n";
        quotes.forEach(q => {
          csvContent += `"${q.id}";"${q.clientName || ''}";"${q.createdAt || ''}";"${q.total}";"${q.status || ''}"\n`;
        });
      } else if (viewName === 'Ordens de Serviço') {
        csvContent += "ID;Servico;Cliente;Endereco;DataAgendada;Horario;Equipe;Status\n";
        serviceOrders.forEach(o => {
          csvContent += `"${o.id}";"${o.serviceName || ''}";"${o.clientName || ''}";"${o.location || ''}";"${o.dateScheduled || ''}";"${o.timeRange || ''}";"${o.teamName || ''}";"${o.status || ''}"\n`;
        });
      } else {
        csvContent += "ID;Data;Faturamento;Meta\n";
        csvContent += `"BI-01";"2026-06";"${totalFaturamento}";"72.5%"\n`;
      }

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `${viewName.replace(/\s+/g, '_')}_${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      triggerToast(`Relatório de "${viewName}" exportado com sucesso no formato .${format.toUpperCase()}!`, 'success');
    } catch (err) {
      console.error(err);
      triggerToast('Erro ao compor exportação de planilhas.', 'error');
    }
  };

  return (
    <div className="flex h-screen bg-[#0d0d0d] overflow-hidden relative" id="admin-backoffice-main">
      
      {/* Premium Floating Toast Notification */}
      {toast && (
        <div className="fixed top-6 right-6 z-[99999] animate-fade max-w-sm bg-[#121212] border border-[#c5a059]/40 text-white rounded-xl shadow-2xl p-4 flex items-start space-x-3 backdrop-blur-md">
          <div className="p-1 rounded bg-[#c5a059]/10 text-[#c5a059] mt-0.5">
            <Check className="w-4 h-4" />
          </div>
          <div className="flex-1">
            <p className="font-mono text-[9px] uppercase font-bold tracking-wider text-[#c5a059]">SISTEMA NOTIFICAÇÃO</p>
            <p className="text-xs text-stone-300 mt-1 leading-relaxed font-sans">{toast.message}</p>
          </div>
          <button 
            onClick={() => setToast(null)}
            className="text-stone-500 hover:text-white transition p-0.5 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
      
      {/* Background overlay on mobile when sidebar is open */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-40 md:hidden transition-opacity"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR NAVEGATIVA */}
      <aside 
        className={`fixed md:relative inset-y-0 left-0 z-50 w-64 bg-[#121212] flex flex-col border-r border-[#242424] transform ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        } transition-transform duration-200 ease-in-out`} 
        id="sidebar-admin"
      >
        {/* Logo block */}
        <div className="p-6 border-b border-[#242424] flex items-center justify-between">
          <div className="text-left">
            <span className="font-serif tracking-[0.15em] text-[#c5a059] text-base font-light leading-none block">CA.RO TECH</span>
            <span className="text-[9px] uppercase font-mono tracking-[0.3em] text-[#7C7873] block mt-0.5">PLATAFORMA GESTÃO</span>
          </div>
          <span className={`px-2 py-0.5 rounded text-[8px] uppercase font-mono font-bold tracking-wider ${
            loggedStaff?.role === 'admin' 
              ? 'bg-[#1D2C22] text-[#69AF52] border-[#2E4833]' 
              : 'bg-[#312513] text-amber-500 border-[#4C3B24]'
          }`}>
            {loggedStaff?.role === 'admin' ? 'ADMIN' : 'EQuIPE'}
          </span>
        </div>

        {/* Dynamic & Restricted Menu Items */}
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          {[
            { id: 'dashboard', label: 'Dashboard Executivo', icon: BarChart3, permissionKey: 'dashboard' },
            { id: 'tutorial', label: 'Como Usar', icon: HelpCircle, permissionKey: 'dashboard' },
            { id: 'crm', label: 'Clientes / CRM', icon: Users, permissionKey: 'crm' },
            { id: 'messages', label: 'Mensagens', icon: MessageSquare, permissionKey: 'crm' },
            { id: 'services', label: 'Serviços & Checklists', icon: Briefcase, permissionKey: 'services' },
            { id: 'quotes', label: 'Orçamentos / Propostas', icon: FileText, permissionKey: 'quotes' },
            { id: 'orders', label: 'Ordens de Serviço', icon: ClipboardList, permissionKey: 'orders' },
            { id: 'calendar', label: 'Agenda Inteligente', icon: Calendar, permissionKey: 'calendar' },
            { id: 'finance', label: 'Fluxo Financeiro', icon: DollarSign, permissionKey: 'finance' },
            { id: 'permissions', label: 'Controle de Equipes', icon: Sliders, permissionKey: 'permissions' },
            { id: 'settings', label: 'Configurações', icon: Settings, permissionKey: 'permissions' },
            { id: 'about', label: 'Sobre Nós', icon: Sparkles, permissionKey: 'dashboard' },
          ]
          .filter(item => {
            if (!loggedStaff) return true;
            // Admins bypass all restrictions
            if (loggedStaff.role === 'admin') return true;
            // Employees get evaluated with detailed checkboxes
            const permVal = loggedStaff.permissions?.[item.permissionKey as keyof typeof loggedStaff.permissions];
            return permVal !== false;
          })
          .map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`btn-menu-${item.id}`}
                onClick={() => {
                  setActiveTab(item.id as any);
                  setIsSidebarOpen(false);
                }}
                className={`w-full flex items-center px-3.5 py-3 rounded-lg text-xs tracking-wider uppercase font-mono font-bold transition-all duration-150 ${
                  isActive 
                    ? 'bg-[#c5a059] text-black font-extrabold shadow-lg shadow-[#c5a059]/20' 
                    : 'text-stone-300 hover:text-white hover:bg-white/5 border border-transparent hover:border-white/5'
                }`}
              >
                <Icon className={`w-4 h-4 mr-3 flex-shrink-0 ${isActive ? 'text-black' : 'text-[#c5a059]'}`} />
                <span className="truncate">{item.label}</span>
                {item.id === 'finance' && typeof contasAReceber !== 'undefined' && contasAReceber > 0 && (
                  <span className="ml-auto inline-block w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                )}
              </button>
            );
          })}
        </nav>

        {/* PROFILE TOGGLER IN FOOTER */}
        <div className="p-4 border-t border-[#242424] bg-[#181818] space-y-2">
          <div className="flex items-center space-x-3 mb-2">
            <div className="w-8 h-8 rounded-full bg-[#c5a059] flex items-center justify-center text-black font-bold text-xs font-mono uppercase">
              {loggedStaff?.name ? loggedStaff.name.slice(0, 2) : 'ST'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-mono font-semibold text-white truncate">{loggedStaff?.name || 'Funcionário'}</p>
              <p className="text-[9px] text-[#7C7873] truncate">{loggedStaff?.role === 'admin' ? 'Gerente Executivo' : 'Especialista Técnico'}</p>
            </div>
          </div>
          <div className="pt-2 border-t border-[#2c2c2c] space-y-2.5">
            <button
              onClick={onLogout}
              className="w-full bg-red-950/30 hover:bg-red-950/80 border border-red-900/40 text-red-300 text-[10px] font-mono py-1.5 px-2 rounded-lg transition text-center font-bold tracking-wider"
            >
              DESCONECTAR
            </button>
          </div>
        </div>
      </aside>

      {/* PAINEL CENTRAL DE CONTEÚDO */}
      <main className="flex-1 flex flex-col overflow-hidden bg-[#070707]" id="workspace-admin">
        {/* Top Header info */}
        <header className="h-16 bg-[#0c0c0c] border-b border-white/5 px-4 md:px-8 flex items-center justify-between flex-shrink-0 select-none">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="md:hidden p-2 text-white/80 hover:text-white rounded hover:bg-white/5 cursor-pointer flex items-center justify-center mr-1"
            >
              <Menu className="w-5 h-5 text-[#c5a059]" />
            </button>
            <h1 className="font-serif font-light text-base md:text-lg tracking-wide text-white">
              {activeTab === 'dashboard' && 'Visão Geral'}
              {activeTab === 'crm' && 'Clientes'}
              {activeTab === 'messages' && 'Mensagens & Solicitações'}
              {activeTab === 'services' && 'Catálogo de Serviços'}
              {activeTab === 'quotes' && 'Orçamentos'}
              {activeTab === 'orders' && 'Ordens de Serviço'}
              {activeTab === 'calendar' && 'Agenda'}
              {activeTab === 'finance' && 'Fluxo de Caixa'}
              {activeTab === 'permissions' && 'Acessos & Colaboradores'}
              {activeTab === 'reports' && 'Relatórios'}
              {activeTab === 'settings' && 'Configurações da Empresa'}
              {activeTab === 'about' && 'Sobre Nós'}
              {activeTab === 'tutorial' && 'Como Usar'}
            </h1>
          </div>
          <div className="flex items-center space-x-6">
            <div className="text-right hidden md:block">
              <span className="text-[10px] text-[#7C7873] font-mono block">FATURAMENTO EFETIVO</span>
              <span className="font-mono text-xs font-semibold text-emerald-400">
                {totalFaturamento.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
              </span>
            </div>
            <div className="h-6 w-px bg-[#242424]" />
            <div className="text-right">
              <span className="text-[10px] text-[#7C7873] font-mono block">SESSÃO DE TRABALHO</span>
              <span className="font-mono text-xs font-semibold text-[#c5a059]">08 Jun 2026</span>
            </div>
          </div>
        </header>

        {/* ÁREA CENTRAL EM BANDEJAS */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-[#090909]" id="inner-view-admin">
          
          {/* 1. DASHBOARD TAB */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8" id="tab-dashboard-view">
              {/* KPIs Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card id="kpi-card-billing">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-[10px] uppercase font-mono text-[#7C7873] tracking-wider mb-1">Faturamento Realizado</p>
                      <h3 className="text-xl font-mono font-medium text-stone-100">
                        {totalFaturamento.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                      </h3>
                    </div>
                    <div className="p-2 rounded bg-[#D0E1CC] text-[#23381F]">
                      <DollarSign className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="mt-3 flex items-center text-[10px] text-green-400 font-mono">
                    <span className="font-bold">100% recebimento à vista</span>
                  </div>
                </Card>

                <Card id="kpi-card-receivable">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-[10px] uppercase font-mono text-[#7C7873] tracking-wider mb-1">Contas a Receber</p>
                      <h3 className="text-xl font-mono font-medium text-amber-400">
                        {contasAReceber.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                      </h3>
                    </div>
                    <div className="p-2 rounded bg-amber-950/40 text-amber-400 border border-amber-900/20">
                      <Clock className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="mt-3 flex items-center text-[10px] text-[#7C7873] font-mono">
                    <span>Aguardando execução da O.S.</span>
                  </div>
                </Card>

                <Card id="kpi-card-conversion">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-[10px] uppercase font-mono text-[#7C7873] tracking-wider mb-1">Conversão de Orçamentos</p>
                      <h3 className="text-xl font-mono font-medium text-purple-300">{quoteConversionRate}%</h3>
                    </div>
                    <div className="p-2 rounded bg-purple-950/40 text-purple-300 border border-purple-950/30">
                      <FileText className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="mt-3 flex items-center text-[10px] text-[#7C7873] font-mono">
                    <span>{approvedQuotes} aprovados de {totalQuotes} emitidos</span>
                  </div>
                </Card>

                <Card id="kpi-card-operations">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-[10px] uppercase font-mono text-[#7C7873] tracking-wider mb-1">Serviços em Campo</p>
                      <h3 className="text-xl font-mono font-medium text-stone-100">{ongoingServicesCount}</h3>
                    </div>
                    <div className="p-2 rounded bg-blue-950/40 text-blue-300 border border-blue-900/302">
                      <ClipboardList className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="mt-3 flex items-center text-[10px] text-red-400 font-mono font-semibold">
                    {delayedServicesCount > 0 ? `⚠️ ${delayedServicesCount} pendências atrasadas` : '✅ Logística em dia'}
                  </div>
                </Card>
              </div>

              {/* Middle Section: Live Feeds and Shortcut cards */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Pending Actions Feed */}
                <div className="lg:col-span-2 space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif font-light text-white tracking-wide text-base flex items-center">
                      <span className="w-1.5 h-1.5 bg-[#c5a059] rounded-full mr-2 animate-pulse" />
                      Próximos Atendimentos
                    </h3>
                    <button onClick={() => setActiveTab('calendar')} className="text-[10px] font-mono text-[#c5a059] hover:underline uppercase tracking-wider">
                      Ver Agenda Completa →
                    </button>
                  </div>
                  <div className="space-y-4">
                    {serviceOrders.filter(so => so.status !== 'Finalizado').slice(0, 3).map((os) => (
                      <div 
                        key={os.id}
                        onClick={() => { setActiveTab('orders'); setSelectedOsId(os.id); }}
                        className="bg-[#121212] border border-white/5 rounded-xl p-5 hover:border-[#c5a059] transition cursor-pointer flex justify-between items-center shadow-lg hover:shadow-[#c5a059]/5"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center space-x-2">
                            <span className="font-mono text-xs font-semibold text-[#c5a059]">{os.id}</span>
                            <PremiumBadge label={os.status} type={os.status === 'Aguardando início' ? 'warning' : 'info'} />
                          </div>
                          <p className="text-xs font-medium text-stone-100">{os.serviceName}</p>
                          <p className="text-[11px] text-[#7C7873] flex items-center">
                            <MapPin className="w-3 h-3 mr-1 text-[#c5a059]" /> {os.clientName}
                          </p>
                        </div>
                        <div className="text-right flex flex-col items-end">
                          <span className="text-[10px] font-mono bg-white/5 border border-white/5 px-2 py-0.5 rounded text-stone-300">{os.dateScheduled}</span>
                          <span className="text-[10px] text-[#7C7873] font-mono mt-1">{os.timeRange}</span>
                          <span className="text-xs text-[#c5a059] font-semibold flex items-center mt-2 font-mono text-[10px] uppercase tracking-wider">
                            Despachar <ChevronRight className="w-3.5 h-3.5 ml-1" />
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Operational Flow Quick Guide */}
                  <div className="bg-[#101010] text-white border border-white/5 rounded-xl p-6 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-10">
                      <Sparkles className="w-40 h-40 text-[#c5a059]" />
                    </div>
                    <span className="text-[10px] font-mono tracking-widest text-[#c5a059] uppercase block mb-1">Começo Rápido</span>
                    <h4 className="font-serif text-[#e5e5e5] text-base mb-2">Em 3 passos você fecha um trabalho:</h4>
                    <p className="text-xs text-stone-400 mb-4 max-w-lg leading-relaxed">
                      1. Em <strong className="text-white hover:underline cursor-pointer hover:text-[#c5a059]" onClick={() => setActiveTab('services')}>Serviços</strong>, cadastre o que você oferece (nome + preço).<br />
                      2. Em <strong className="text-white hover:underline cursor-pointer hover:text-[#c5a059]" onClick={() => setActiveTab('quotes')}>Orçamentos</strong>, gere a proposta e baixe o PDF com sua logo.<br />
                      3. Acompanhe a entrega em <strong className="text-white hover:underline cursor-pointer hover:text-[#c5a059]" onClick={() => setActiveTab('orders')}>Ordens de Serviço</strong> e receba no <strong className="text-white hover:underline cursor-pointer hover:text-[#c5a059]" onClick={() => setActiveTab('finance')}>Financeiro</strong>.
                    </p>
                    <div className="flex space-x-3">
                      <LuxuryButton variant="gold" onClick={() => setIsNewQuoteModalOpen(true)}>
                        Criar Orçamento
                      </LuxuryButton>
                    </div>
                  </div>
                </div>

                {/* Sidebar summary on Dash */}
                <div className="space-y-6">
                  <h3 className="font-serif font-light text-white tracking-wide text-base">Mensagens</h3>
                  <div className="bg-[#121212] border border-white/5 rounded-xl p-5 space-y-4 shadow-xl">
                    {chatThreads.length === 0 && (
                      <p className="text-xs text-[#9C9893] leading-relaxed text-center py-2">Nenhuma conversa ainda.</p>
                    )}

                    <div className="pt-2 divide-y divide-white/5">
                      {chatThreads.map((thread) => (
                        <div 
                          key={thread.clientId}
                          onClick={() => { setActiveChatClientId(thread.clientId); }}
                          className={`py-3 flex items-center cursor-pointer hover:bg-white/5 transition -mx-3 px-3 rounded-lg ${activeChatClientId === thread.clientId ? 'bg-white/5 border border-white/5' : ''}`}
                        >
                          <div className="w-8 h-8 rounded-full bg-[#c5a059]/10 text-[#c5a059] border border-[#c5a059]/20 flex items-center justify-center font-serif text-xs font-semibold">
                            {thread.clientName.substring(0, 2)}
                          </div>
                          <div className="ml-3 flex-1 overflow-hidden">
                            <div className="flex justify-between items-baseline">
                              <span className="text-xs font-medium text-stone-100 truncate block max-w-[120px]">{thread.clientName}</span>
                              <span className="text-[9px] text-[#7C7873] font-mono">01:10</span>
                            </div>
                            <p className="text-[10px] text-[#7C7873] truncate">{thread.lastMessage}</p>
                          </div>
                          {thread.unreadCount > 0 && (
                            <span className="ml-2 w-5 h-5 bg-[#c5a059] text-black rounded-full text-[10px] font-mono flex items-center justify-center font-bold">
                              {thread.unreadCount}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>

                    <p className="text-[10px] text-emerald-400 text-center font-mono py-1 border-t border-white/5 flex items-center justify-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      Mensagens em tempo real
                    </p>
                  </div>

                  {/* Operational Agenda Quick view widget - INTEGRATED ON DASHBOARD */}
                  <div className="bg-[#121212] border border-white/5 rounded-xl p-5 shadow-xl">
                    <div className="flex items-center justify-between mb-3.5 border-b border-white/5 pb-2.5">
                      <h4 className="text-xs font-mono uppercase font-semibold text-[#c5a059] flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" /> Agenda Executiva do Mês
                      </h4>
                      <span className="text-[9px] font-mono font-bold bg-[#c5a059]/10 text-[#c5a059] px-2 py-0.5 rounded uppercase">Ativa</span>
                    </div>
                    <div className="space-y-3.5">
                      {recurrences.map((rec) => (
                        <div key={rec.id} className="text-xs border-b border-white/5 pb-3 last:border-0 last:pb-0">
                          <div className="flex justify-between items-start">
                            <span className="font-medium text-stone-100 truncate max-w-[130px]">{rec.clientName}</span>
                            <PremiumBadge label={rec.status} type={rec.status === 'Agendado' ? 'success' : 'warning'} />
                          </div>
                          <p className="text-[10px] text-stone-400 mt-1">{rec.serviceName}</p>
                          <div className="flex items-center justify-between mt-2.5 text-[9px] font-mono">
                            <span className="text-[#9C9893] flex items-center">
                              <Clock className="w-3 h-3 mr-1 text-[#c5a059]" /> {rec.frequency}
                            </span>
                            <span className="text-amber-400 font-semibold">Targ: {rec.nextSuggestedDate}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. CRM TAB */}
          {activeTab === 'crm' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="tab-crm-view">
              {/* Assistente IA — cadastrar/buscar/alterar por comando */}
              <div className="lg:col-span-12">
                <div className="bg-gradient-to-r from-[#c5a059]/10 to-transparent border border-[#c5a059]/25 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles className="w-4 h-4 text-[#c5a059]" />
                    <span className="text-[11px] font-mono uppercase tracking-wider text-[#c5a059]">Assistente IA — fale por comando</span>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={crmAiInput}
                      onChange={e => setCrmAiInput(e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter') runCrmAi(); }}
                      placeholder='Ex: "cadastrar cliente João Silva, CPF 123.456.789-09, telefone (11) 99999-0000" · "buscar Maria" · "alterar o telefone do João para 11988887777"'
                      className="flex-1 bg-[#141414] border border-white/10 rounded-lg text-xs py-2.5 px-3 text-white focus:outline-none focus:border-[#c5a059]"
                    />
                    <button onClick={runCrmAi} disabled={crmAiLoading} className="bg-[#c5a059] text-black font-bold text-xs font-mono uppercase px-4 rounded-lg hover:bg-[#d4b06a] transition cursor-pointer disabled:opacity-60 whitespace-nowrap">
                      {crmAiLoading ? 'Pensando…' : 'Enviar'}
                    </button>
                  </div>
                  <p className="text-[10px] text-stone-500 mt-1.5">A IA cadastra, busca e altera clientes por você.</p>
                </div>
              </div>

              {/* Central left side client search and list */}
              <div className="lg:col-span-4 space-y-4">
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 w-4 h-4 text-[#7C7873]" />
                  <input
                    type="text"
                    placeholder="Buscar cliente..."
                    value={clientSearch}
                    onChange={(e) => setClientSearch(e.target.value)}
                    className="w-full bg-white border border-[#E9E6E0] pl-9 pr-4 py-2 rounded-lg text-xs font-mono focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>

                <div className="space-y-2 max-h-[500px] overflow-y-auto w-full">
                  {clients
                    .filter(c => c.name.toLowerCase().includes(clientSearch.toLowerCase()))
                    .map((client) => {
                      const isSelected = selectedClientId === client.id;
                      return (
                        <div
                          key={client.id}
                          onClick={() => setSelectedClientId(client.id)}
                          className={`p-4 rounded-xl border transition cursor-pointer text-left ${
                            isSelected
                              ? 'border-[#c5a059] bg-[#121212] shadow-sm'
                              : 'border-white/5 bg-[#0c0c0c] hover:border-stone-600'
                          }`}
                        >
                          <div className="flex justify-between items-start mb-1">
                            <span className="text-[10px] font-mono text-[#7C7873]">{client.id}</span>
                            <PremiumBadge label={client.type} type={client.type} />
                          </div>
                          <p className="text-xs font-semibold text-white truncate">{client.name}</p>
                          <p className="text-[10px] text-[#7C7873] font-mono mt-1">{client.city}</p>
                        </div>
                      );
                    })}
                </div>

                <LuxuryButton variant="primary" className="w-full" onClick={() => setIsNewClientModalOpen(true)}>
                  <Plus className="w-3.5 h-3.5 inline mr-1" /> Novo Cliente
                </LuxuryButton>
              </div>

              {/* Central right side client file */}
              <div className="lg:col-span-8">
                {selectedClientId ? (
                  (() => {
                    const client = clients.find(c => c.id === selectedClientId);
                    if (!client) return <p className="text-xs text-stone-500">Nenhum cliente selecionado.</p>;
                    
                    const clientQuotes = quotes.filter(q => q.clientId === client.id);
                    const clientOs = serviceOrders.filter(o => o.clientId === client.id);
                    const clientFin = finances.filter(f => f.clientId === client.id);

                    return (
                      <div className="space-y-6">
                        <Card>
                          <div className="flex justify-between items-start border-b border-white/5 pb-5">
                            <div>
                              <div className="flex items-center space-x-3 mb-2">
                                <h2 className="font-serif text-xl font-light text-white">{client.name}</h2>
                                <PremiumBadge label={client.status} type={client.status === 'Ativo' ? 'success' : 'critical'} />
                              </div>
                              <p className="text-xs font-mono text-[#7C7873]">Registrado sob CNPJ/CPF: {client.document}</p>
                            </div>
                            <div className="flex items-center space-x-2">
                              <button 
                                onClick={() => {
                                  setEditingClient(client);
                                  setIsEditClientModalOpen(true);
                                }}
                                className="bg-[#c5a059]/10 hover:bg-[#c5a059] text-[#c5a059] hover:text-black hover:font-bold border border-[#c5a059]/30 rounded px-2.5 py-1 text-[10px] font-mono transition flex items-center gap-1 cursor-pointer select-none"
                              >
                                <Edit className="w-3 h-3 text-[#c5a059] hover:text-black" /> Editar Cadastro
                              </button>
                              <PremiumBadge label={client.type} type={client.type} />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-5">
                            <div className="space-y-4">
                              <h4 className="text-[10px] font-mono uppercase font-semibold text-white/50">Informações de Contato</h4>
                              <div className="space-y-2 text-xs text-stone-300">
                                <p className="flex items-center"><Phone className="w-3.5 h-3.5 mr-2 text-[#c5a059]" /> {client.phone}</p>
                                <p className="flex items-center"><Mail className="w-3.5 h-3.5 mr-2 text-[#c5a059]" /> {client.email}</p>
                                <p className="flex items-center"><MapPin className="w-3.5 h-3.5 mr-2 text-[#c5a059]" /> {client.address} - {client.city}</p>
                              </div>
                            </div>

                            <div className="space-y-4">
                              <h4 className="text-[10px] font-mono uppercase font-semibold text-white/50">Apoio Interno</h4>
                              <div className="bg-[#181818] p-3 rounded-lg border border-white/5 space-y-1.5 text-xs text-stone-300">
                                <p><strong>Gestor Comercial:</strong> {client.responsibleStaff}</p>
                                <p className="text-[10px] text-[#7C7873]">Exige técnicos com credencial executiva.</p>
                              </div>
                            </div>
                          </div>

                          <div className="mt-6 pt-6 border-t border-white/10 space-y-3">
                            <h4 className="text-[10px] font-mono uppercase font-semibold text-white/50">Diretivas Especializadas / Observações</h4>
                            <p className="text-xs text-stone-300 leading-relaxed bg-[#c5a059]/5 p-4 rounded-lg border-l-4 border-[#c5a059]">
                              {client.notes}
                            </p>
                          </div>
                        </Card>

                        {/* Interactive lists relating to the selected client */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <Card className="max-h-[300px] overflow-y-auto bg-[#181818] border border-white/5">
                            <h4 className="text-xs font-mono uppercase font-bold text-[#c5a059] mb-3">Histórico de Propostas</h4>
                            {clientQuotes.length === 0 ? (
                              <p className="text-xs text-[#7C7873]">Nenhum orçamento emitido ainda.</p>
                            ) : (
                              <div className="space-y-2">
                                {clientQuotes.map(q => (
                                  <div key={q.id} className="text-xs border-b border-white/5 pb-2 last:border-0 last:pb-0 flex justify-between items-center">
                                    <div>
                                      <p className="font-mono font-medium text-white">{q.id}</p>
                                      <p className="text-[10px] text-[#7C7873]">{q.createdAt} • Total: {q.total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
                                    </div>
                                    <PremiumBadge label={q.status} type={q.status === 'Convertido em OS' ? 'success' : 'info'} />
                                  </div>
                                ))}
                              </div>
                            )}
                          </Card>

                          <Card className="max-h-[300px] overflow-y-auto bg-[#181818] border border-white/5">
                            <h4 className="text-xs font-mono uppercase font-bold text-[#c5a059] mb-3">Atendimentos Técnico-Operacionais</h4>
                            {clientOs.length === 0 ? (
                              <p className="text-xs text-[#7C7873]">Nenhuma ordem de trabalho agendada.</p>
                            ) : (
                              <div className="space-y-2">
                                {clientOs.map(o => (
                                  <div key={o.id} className="text-xs border-b border-white/5 pb-2 last:border-0 last:pb-0 flex justify-between items-center">
                                    <div>
                                      <p className="font-mono font-medium text-white">{o.id}</p>
                                      <p className="text-[10px] text-[#7C7873]">{o.dateScheduled} • {o.serviceName}</p>
                                    </div>
                                    <PremiumBadge label={o.status} type={o.status === 'Finalizado' ? 'success' : 'warning'} />
                                  </div>
                                ))}
                              </div>
                            )}
                          </Card>
                        </div>

                        {/* CRM Messenger Block */}
                        <Card className="bg-[#121212] border border-[#c5a059]/20">
                          <div className="flex items-center justify-between border-b border-white/5 pb-3 mb-4">
                            <div className="flex items-center space-x-2">
                              <MessageSquare className="w-4 h-4 text-[#c5a059]" />
                              <h4 className="text-xs font-mono uppercase font-bold text-white">Canal Direto com o Cliente ({client.name})</h4>
                            </div>
                            <span className="text-[9px] font-mono text-[#c5a059] uppercase tracking-wider bg-[#c5a059]/10 px-2 py-0.5 rounded">Enlace Ativo</span>
                          </div>

                          <div className="space-y-3 max-h-[220px] overflow-y-auto p-3 bg-black/40 rounded-lg border border-white/5 font-mono text-[11px] mb-4">
                            {chatMessages.filter(m => m.clientId === client.id).length === 0 ? (
                              <p className="text-stone-500 text-center py-4">Nenhuma mensagem trocada ainda com este cliente. Comece um alinhamento tecnológico abaixo.</p>
                            ) : (
                              chatMessages
                                .filter(m => m.clientId === client.id)
                                .map((msg) => (
                                  <div key={msg.id} className={`p-2 rounded max-w-[85%] ${msg.sender === 'client' ? 'bg-[#181818] border border-white/5 mr-auto' : 'bg-[#c5a059]/10 border border-[#c5a059]/20 ml-auto'}`}>
                                    <div className="flex items-center justify-between mb-1 text-[9px] opacity-75">
                                      <span className={msg.sender === 'client' ? 'text-blue-300' : 'text-[#c5a059]'}>{msg.senderName}</span>
                                      <span>{new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                                    </div>
                                    <p className="text-white break-words">{msg.message}</p>
                                  </div>
                                ))
                            )}
                          </div>

                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={crmDirectChatMessage}
                              onChange={(e) => setCrmDirectChatMessage(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' && crmDirectChatMessage.trim()) {
                                  const text = crmDirectChatMessage.trim();
                                  onAddChatMessage({
                                    id: `staff-msg-${Date.now()}`,
                                    clientId: client.id,
                                    sender: 'staff',
                                    senderName: loggedStaff.name || 'Atendimento',
                                    message: text,
                                    timestamp: new Date().toISOString()
                                  });
                                  setCrmDirectChatMessage('');
                                  triggerToast('Mensagem enviada com sucesso ao cliente!', 'success');
                                }
                              }}
                              placeholder="Digite uma mensagem, diretriz técnica ou anotação para o cliente..."
                              className="flex-1 bg-black text-xs text-white border border-white/10 px-3 py-2 rounded-lg focus:outline-none focus:border-[#c5a059] h-9"
                            />
                            <button
                              onClick={() => {
                                if (!crmDirectChatMessage.trim()) return;
                                onAddChatMessage({
                                  id: `staff-msg-${Date.now()}`,
                                  clientId: client.id,
                                  sender: 'staff',
                                  senderName: loggedStaff.name || 'Atendimento',
                                  message: crmDirectChatMessage.trim(),
                                  timestamp: new Date().toISOString()
                                });
                                setCrmDirectChatMessage('');
                                triggerToast('Mensagem enviada com sucesso ao cliente!', 'success');
                              }}
                              className="bg-[#c5a059] text-black font-semibold text-xs px-4 rounded-lg flex items-center justify-center gap-1.5 hover:bg-[#b08e4d] transition cursor-pointer"
                            >
                              <Send className="w-3.5 h-3.5" /> Enviar
                            </button>
                          </div>
                        </Card>
                      </div>
                    );
                  })()
                ) : (
                  <p className="text-xs text-stone-500">Nenhum cliente cadastrado.</p>
                )}
              </div>
            </div>
          )}

          {/* 3. CATÁLOGO DE SERVIÇOS TAB */}
          {activeTab === 'services' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="tab-services-view animate-fade">
              <div className="lg:col-span-4 space-y-4">
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 w-4 h-4 text-[#7C7873]" />
                  <input
                    type="text"
                    placeholder="Buscar serviço..."
                    value={serviceSearch}
                    onChange={(e) => setServiceSearch(e.target.value)}
                    className="w-full bg-[#0c0c0c] text-white border border-white/10 pl-9 pr-4 py-2 rounded-lg text-xs font-mono focus:border-[#c5a059] focus:outline-none"
                  />
                </div>

                <div className="space-y-2 max-h-[500px] overflow-y-auto">
                  {services
                    .filter(s => s.name.toLowerCase().includes(serviceSearch.toLowerCase()))
                    .map((serv) => {
                      const isSelected = selectedServiceId === serv.id;
                      return (
                        <div
                          key={serv.id}
                          onClick={() => setSelectedServiceId(serv.id)}
                          className={`p-4 rounded-xl border-2 transition-all duration-200 cursor-pointer text-left ${
                            isSelected
                              ? 'border-[#c5a059] bg-[#1a140a]/45 shadow-lg shadow-[#c5a059]/10'
                              : 'border-white/10 bg-[#141414] hover:border-stone-400 hover:bg-[#1c1c1c]'
                          }`}
                        >
                          <div className="flex justify-between items-start mb-1.5">
                            <span className="text-[9px] font-mono bg-[#c5a059]/25 text-white border border-[#c5a059]/50 px-2 py-0.5 rounded uppercase font-extrabold tracking-wider">{serv.category}</span>
                            <PremiumBadge label={serv.status} type={serv.status === 'Ativo' ? 'success' : 'critical'} />
                          </div>
                          <p className="text-xs font-bold text-white tracking-wide truncate">{serv.name}</p>
                          <p className="text-[10px] text-stone-300 font-mono mt-1 font-semibold flex items-center justify-between">
                            <span>Preço Base:</span>
                            <span className="text-[#c5a059] font-bold">{serv.basePrice.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                          </p>
                        </div>
                      );
                    })}
                </div>

                <LuxuryButton variant="primary" className="w-full" onClick={() => setIsNewServiceModalOpen(true)}>
                  <Plus className="w-3.5 h-3.5 inline mr-1" /> Novo Serviço na Grade
                </LuxuryButton>
              </div>

              {/* Service details sheet */}
              <div className="lg:col-span-8">
                {selectedServiceId ? (
                  (() => {
                    const serv = services.find(s => s.id === selectedServiceId);
                    if (!serv) return <p className="text-xs text-stone-500 font-mono">Nenhum serviço selecionado.</p>;

                    return (
                      <div className="space-y-6">
                        <Card className="border border-white/5">
                          <div className="flex justify-between items-start border-b border-white/5 pb-5">
                            <div>
                              <div className="flex items-center space-x-3 mb-1">
                                <h3 className="font-serif text-xl font-light text-white">{serv.name}</h3>
                                <PremiumBadge label={serv.status} type={serv.status === 'Ativo' ? 'success' : 'critical'} />
                              </div>
                              <p className="text-xs font-mono text-[#c5a059]">Categoria: {serv.category} • Estimativa de Tempo: {serv.standardDuration}</p>
                            </div>
                            <div className="text-right">
                              <span className="text-[9px] text-stone-400 font-mono block uppercase">PREÇO BASE GERAL</span>
                              <span className="font-mono text-base font-semibold text-white">
                                {serv.basePrice.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                              </span>
                            </div>
                          </div>

                          <div className="py-6 space-y-4">
                            <h4 className="text-[10px] font-mono uppercase font-semibold text-[#c5a059] tracking-wider">Descrição Detalhada do Serviço</h4>
                            <p className="text-xs text-stone-200 leading-relaxed font-sans">
                              {serv.description}
                            </p>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-5 border-t border-white/5 bg-[#181818]/50 p-4 rounded-lg">
                            <div className="space-y-1.5 text-xs text-stone-300 font-mono">
                              <p><strong>Custo Interno Insumo:</strong> {serv.estimatedCost.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
                              <p><strong>Recorrência Sugerida:</strong> {serv.suggestedRecurrence}</p>
                              <p><strong>Líder de Logística Técnico:</strong> {serv.responsibleTeam}</p>
                            </div>
                            <div className="space-y-1.5 text-xs text-stone-300 font-mono">
                              <p className="text-[#c5a059] uppercase text-[9px] tracking-wider">Insumos e Materiais de Trabalho:</p>
                              <p className="italic text-stone-400">{serv.materialsNeeded || 'Nenhum material necessário configurado.'}</p>
                            </div>
                          </div>
                        </Card>

                        {/* Presets Checklist items defined */}
                        <Card className="border border-white/5">
                          <h4 className="text-xs font-mono uppercase font-bold text-[#c5a059] mb-4 flex items-center">
                            <CheckSquare className="w-4 h-4 mr-2 text-[#c5a059]" /> Checklist Padrão de Conformidade Operacional
                          </h4>
                          <p className="text-xs text-stone-400 mb-4 font-sans">
                            Série de verificações obrigatórias que aparecem para as equipes técnicas de campo para garantir a excelência e eficácia do serviço:
                          </p>
                          <div className="space-y-2.5">
                            {serv.checklistPreset.map((chkItem, index) => (
                              <div key={index} className="flex items-start text-xs text-stone-200 font-mono bg-black/40 p-3 rounded border border-white/5 hover:border-[#c5a059]/30 transition">
                                <span className="bg-[#c5a059] text-black w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] mr-3 flex-shrink-0 font-mono">
                                  {index + 1}
                                </span>
                                <div>
                                  <p className="font-semibold text-white">{chkItem}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </Card>
                      </div>
                    );
                  })()
                ) : (
                  <p className="text-xs text-stone-500 font-mono">Nenhum serviço disponível.</p>
                )}
              </div>
            </div>
          )}

          {/* 4. ORÇAMENTOS / PROPOSTAS TAB */}
          {activeTab === 'quotes' && (
            <div className="space-y-6" id="tab-quotes-view animate-fade">
              <div className="flex justify-between items-center bg-[#121212] p-4 border border-white/5 rounded-xl flex-wrap gap-4">
                <div className="flex space-x-3 items-center">
                  <div className="relative">
                    <Search className="absolute left-3 top-2 w-4 h-4 text-[#7C7873]" />
                    <input
                      type="text"
                      placeholder="Buscar proposta..."
                      value={quoteSearch}
                      onChange={(e) => setQuoteSearch(e.target.value)}
                      className="bg-black text-white border border-white/10 pl-9 pr-4 py-1.5 rounded-lg text-xs font-mono focus:border-[#c5a059] focus:outline-none w-56 animate-fade"
                    />
                  </div>
                </div>
                <LuxuryButton variant="gold" onClick={() => setIsNewQuoteModalOpen(true)}>
                  <Plus className="w-4 h-4 inline mr-1" /> Emitir Proposta
                </LuxuryButton>
              </div>

              {/* Estimates list visual */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {quotes
                  .filter(q => q.clientName.toLowerCase().includes(quoteSearch.toLowerCase()) || q.id.includes(quoteSearch))
                  .map((quote) => (
                    <div 
                      key={quote.id}
                      className="bg-[#121212] border border-white/5 rounded-xl p-5 hover:border-[#c5a059]/30 transition flex flex-col justify-between"
                    >
                      <div className="space-y-3">
                        <div className="flex justify-between items-start">
                          <span className="text-[10px] font-mono text-[#c5a059] font-semibold">{quote.id}</span>
                          <PremiumBadge label={quote.status} type={quote.status === 'Cancelado' || quote.status === 'Recusado' ? 'critical' : quote.status === 'Convertido em OS' ? 'success' : 'warning'} />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-white truncate">{quote.clientName}</p>
                          <p className="text-[10px] text-[#7C7873] font-mono mt-0.5">Emitido em: {quote.createdAt}</p>
                        </div>
                        <div className="bg-black/40 p-3 rounded-lg border border-white/5 space-y-1">
                          <p className="text-[10px] text-[#c5a059] uppercase font-mono tracking-wider">Serviços Propostos</p>
                          {quote.items.map((it, ix) => (
                            <p key={ix} className="text-xs text-stone-200 truncate font-mono">
                              • {it.quantity}x {it.name}
                            </p>
                          ))}
                        </div>
                      </div>

                      <div className="mt-5 pt-3 border-t border-white/5 flex justify-between items-center">
                        <div>
                          <span className="text-[9px] text-[#7C7873] font-mono block">VALOR LÍQUIDO</span>
                          <span className="font-mono text-sm font-semibold text-white">
                            {quote.total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                          </span>
                        </div>
                        <div className="flex space-x-2">
                          <button 
                            onClick={() => {
                              setEditingQuote(quote);
                              setIsEditQuoteModalOpen(true);
                            }}
                            className="bg-[#c5a059]/10 hover:bg-[#c5a059] p-2 rounded text-[#c5a059] hover:text-black transition border border-[#c5a059]/20" 
                            title="Editar Dados da Proposta"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button 
                            onClick={() => setSimulationPdfQuote(quote)}
                            className="bg-[#c5a059]/10 hover:bg-[#c5a059] p-2 rounded text-[#c5a059] hover:text-black transition border border-[#c5a059]/20" 
                            title="Visualizar Proposta em PDF"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          
                          {quote.status !== 'Convertido em OS' && quote.status !== 'Aprovado' ? (
                            <LuxuryButton 
                              variant="gold" 
                              className="px-2.5 py-1 text-[10px] tracking-tight"
                              onClick={() => {
                                onUpdateQuoteStatus(quote.id, 'Aprovado');
                                convertQuoteToOS({ ...quote, status: 'Aprovado' });
                              }}
                            >
                              Gerar OS
                            </LuxuryButton>
                          ) : (
                            <PremiumBadge label="Convertido" type="success" />
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* 5. ORDENS DE SERVIÇO TAB */}
          {activeTab === 'orders' && (
            <div className="space-y-6" id="tab-orders-view">
              {/* Dynamic filter bar */}
              <div className="flex justify-between items-center bg-white p-4 border border-[#E9E6E0] rounded-xl flex-wrap gap-4">
                <div className="flex space-x-2 items-center">
                  <Filter className="w-4 h-4 text-[#7C7873]" />
                  <span className="text-xs font-mono text-[#7C7873] uppercase mr-2">Filtro operacional:</span>
                  {['all', 'Aguardando início', 'Em produção', 'Em execução', 'Finalizado'].map((f) => (
                    <button
                      key={f}
                      onClick={() => setOsFilter(f)}
                      className={`px-3 py-1 text-[10px] font-mono uppercase tracking-wider rounded-lg transition-all ${
                        osFilter === f 
                          ? 'bg-[#121212] text-white' 
                          : 'bg-[#F2EFE9] text-[#7C7873] hover:bg-stone-200'
                      }`}
                    >
                      {f === 'all' ? 'Ver todas' : f}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Left side list of orders */}
                <div className="lg:col-span-4 space-y-3">
                  {serviceOrders
                    .filter(os => osFilter === 'all' || os.status === osFilter)
                    .map((os) => {
                      const isSelected = selectedOsId === os.id;
                      const allDone = os.checklist.every(item => item.checked);
                      return (
                        <div
                          key={os.id}
                          onClick={() => setSelectedOsId(os.id)}
                          className={`p-4 rounded-xl border transition cursor-pointer text-left bg-white ${
                            isSelected
                              ? 'border-[#D4AF37] shadow'
                              : 'border-[#E9E6E0] hover:border-gray-400'
                          }`}
                        >
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-[10px] font-mono text-[#D4AF37] font-semibold">{os.id}</span>
                            <PremiumBadge label={os.status} type={os.status === 'Finalizado' ? 'success' : 'warning'} />
                          </div>
                          <p className="text-xs font-bold text-[#121212] truncate">{os.serviceName}</p>
                          <p className="text-[10px] text-[#7C7873] font-mono truncate">{os.clientName}</p>
                          <div className="mt-3 flex justify-between items-center text-[9px] text-[#7C7873] font-mono border-t border-[#F2EFE9] pt-2">
                            <span>📅 {os.dateScheduled}</span>
                            <span className={allDone ? 'text-green-700 font-semibold' : ''}>
                              {os.checklist.filter(i=>i.checked).length}/{os.checklist.length} Itens ok
                            </span>
                          </div>
                        </div>
                      );
                    })}
                </div>

                {/* Right side detailed OS sheet */}
                <div className="lg:col-span-8">
                  {selectedOsId ? (
                    (() => {
                      const os = serviceOrders.find(o => o.id === selectedOsId);
                      if (!os) return <p className="text-xs text-stone-500">Nenhuma O.S. selecionada.</p>;

                      return (
                        <div className="space-y-6">
                          <Card>
                            <div className="flex justify-between items-start border-b border-[#F2EFE9] pb-4 mb-4">
                              <div>
                                <div className="flex items-center space-x-3">
                                  <h3 className="font-serif text-lg font-medium text-gray-900">{os.serviceName}</h3>
                                  <PremiumBadge label={os.status} type={os.status === 'Finalizado' ? 'success' : 'warning'} />
                                </div>
                                <p className="text-xs font-mono text-[#7C7873] mt-1">N° Ordem de Serviço: {os.id} • Vinculado ao orçamento {os.quoteId}</p>
                              </div>
                              <div className="text-right">
                                <span className="text-[9px] text-[#7C7873] font-mono block">AGENDADO PARA</span>
                                <span className="font-mono text-xs font-bold bg-[#F2EFE9] px-2 py-1 rounded text-gray-800">
                                  {os.dateScheduled} • {os.timeRange}
                                </span>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-gray-700">
                              <div className="space-y-2">
                                <p><strong>Cliente Atendido:</strong> {os.clientName}</p>
                                <p className="flex items-start"><MapPin className="w-3.5 h-3.5 mr-1 text-[#7C7873] inline flex-shrink-0" /> <span>{os.clientAddress}</span></p>
                                <p><strong>Local do Reparo/Serviço:</strong> {os.location}</p>
                              </div>
                              <div className="space-y-2">
                                <p><strong>Equipe de Campo Encarregada:</strong> {os.teamName}</p>
                                <p><strong>Supervisor Responsável:</strong> {os.responsibleStaff}</p>
                                <p><strong>Duração Estimada:</strong> {os.estimatedDuration}</p>
                              </div>
                            </div>

                            {/* Simulation of checklist updates directly in admin */}
                            <div className="mt-6 pt-6 border-t border-[#F2EFE9] space-y-4">
                              <h4 className="text-[10px] font-mono uppercase font-semibold text-[#121212] tracking-wider">Itens Obrigatorios de Inspeção Técnica</h4>
                              <div className="space-y-2">
                                {os.checklist.map((item, idx) => (
                                  <div 
                                    key={idx}
                                    onClick={() => onToggleChecklistItem(os.id, idx)}
                                    className="flex items-center text-xs text-gray-700 font-mono bg-[#F2EFE9]/30 hover:bg-[#F2EFE9]/50 p-2.5 rounded border border-[#E9E6E0] cursor-pointer"
                                  >
                                    <span className="mr-3 flex-shrink-0 text-[#121212]">
                                      {item.checked ? <CheckSquare className="w-4 h-4 text-green-700" /> : <Square className="w-4 h-4 text-[#7C7873]" />}
                                    </span>
                                    <span className={item.checked ? 'line-through text-[#7C7873]' : ''}>{item.label}</span>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Simulated Photos section */}
                            <div className="mt-6 pt-6 border-t border-[#F2EFE9] space-y-4">
                              <h4 className="text-[10px] font-mono uppercase font-semibold text-[#121212]">Anexo de Evidências Fotográficas</h4>
                              <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                  <span className="text-[9px] uppercase font-mono text-[#7C7873]">Inspeção Antes (Do problema)</span>
                                  <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden border border-gray-200">
                                    {os.photosBefore.length > 0 ? (
                                      <img src={os.photosBefore[0]} referrerPolicy="no-referrer" alt="Antes" className="w-full h-full object-cover" />
                                    ) : (
                                      <div className="w-full h-full flex items-center justify-center text-[10px] text-gray-400 font-mono text-center px-4">
                                        Nenhuma imagem capturada
                                      </div>
                                    )}
                                  </div>
                                </div>
                                <div className="space-y-2">
                                  <span className="text-[9px] uppercase font-mono text-[#7C7873]">Inspeção Depois (Conclusão)</span>
                                  <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden border border-gray-200">
                                    {os.photosAfter.length > 0 ? (
                                      <img src={os.photosAfter[0]} referrerPolicy="no-referrer" alt="Depois" className="w-full h-full object-cover" />
                                    ) : (
                                      <div className="w-full h-full flex items-center justify-center text-[10px] text-gray-400 font-mono text-center px-4">
                                        Nenhuma imagem de acabamento
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Signature simulation */}
                            {os.clientSignature && (
                              <div className="mt-6 pt-6 border-t border-[#F2EFE9] flex items-center justify-between">
                                <div>
                                  <span className="text-[9px] uppercase font-mono text-[#7C7873]">Assinatura do Cliente</span>
                                  <p className="font-serif italic text-sm text-[#121212]">{os.clientSignature}</p>
                                </div>
                                <PremiumBadge label="Assinado por Toque Digital" type="success" />
                              </div>
                            )}

                            {/* Admin notes update action */}
                            <div className="mt-6 pt-6 border-t border-[#F2EFE9] space-y-3">
                              <span className="text-[9px] uppercase font-mono text-[#7C7873] block">Observações Técnicas de Campo</span>
                              <p className="text-xs text-gray-700 italic bg-[#FBFBFA] p-3 rounded-lg border border-[#E9E6E0]">
                                {os.technicalNotes || "Aguardando envio de notas técnicas pelo aplicativo móvel corporativo do técnico."}
                              </p>

                              <div className="flex space-x-2 pt-3">
                                <LuxuryButton 
                                  variant="primary" 
                                  onClick={() => onUpdateServiceOrderStatus(os.id, 'Finalizado')}
                                >
                                  Forçar Conclusão (O.S. Finalizada)
                                </LuxuryButton>
                              </div>
                            </div>
                          </Card>
                        </div>
                      );
                    })()
                  ) : (
                    <p className="text-xs text-stone-500">Selecione uma ordem de serviço na lista para ver os checklists e as evidências técnicas de antes e depois.</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 6. AGENDA INTELIGENTE TAB */}
          {activeTab === 'calendar' && (
            <div className="space-y-6 animate-fade" id="tab-calendar-view">
              {/* Selector horizontal de datas */}
              <Card className="border border-white/5">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h3 className="font-serif text-lg font-light text-white">Cronograma Executivo de Alocações</h3>
                    <p className="text-[10px] text-stone-400 font-mono">Gerenciamento inteligente em tempo real</p>
                  </div>
                  <div className="flex items-center space-x-3 text-xs text-[#7C7873] font-mono flex-wrap gap-2">
                    <span className="flex items-center"><span className="w-2.5 h-2.5 bg-[#c5a059] rounded-full mr-1.5" /> Programado</span>
                    <span className="flex items-center"><span className="w-2.5 h-2.5 bg-green-500 rounded-full mr-1.5" /> Concluídos</span>
                    <button
                      onClick={() => setIsNewOSCalendarModalOpen(true)}
                      className="bg-[#c5a059] text-black font-semibold text-[10px] px-3 py-1.5 rounded uppercase font-mono tracking-wider hover:bg-[#b08e4d] transition cursor-pointer"
                    >
                      <Plus className="w-3 h-3 inline mr-1 -mt-0.5" /> Novo Agendamento
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-7 gap-2 border-b border-white/5 pb-6">
                  {weekDays.map((wd) => {
                    const isSelected = selectedCalendarDate === wd.date;
                    const hasOS = serviceOrders.some(o => o.dateScheduled === wd.date);
                    return (
                      <button
                        key={wd.date}
                        onClick={() => setSelectedCalendarDate(wd.date)}
                        className={`p-3 rounded-xl flex flex-col items-center justify-center transition cursor-pointer relative ${
                          isSelected 
                            ? 'bg-[#c5a059] text-black border border-[#c5a059]' 
                            : 'bg-black/40 border border-white/5 hover:border-[#c5a059]/45 text-white'
                        }`}
                      >
                        <span className="text-[9px] font-mono uppercase tracking-wider mb-1 opacity-80">{wd.day}</span>
                        <span className="text-base font-bold font-mono">{wd.num}</span>
                        {hasOS && (
                          <span className={`w-1.5 h-1.5 rounded-full absolute bottom-1.5 ${isSelected ? 'bg-black' : 'bg-[#c5a059]'}`} />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Grid detailing day events */}
                <div className="pt-6 space-y-4">
                  <h4 className="text-[10px] font-mono uppercase font-semibold text-[#c5a059] tracking-wider">Atendimentos do Dia {selectedCalendarDate}</h4>
                  
                  {serviceOrders.filter(o => o.dateScheduled === selectedCalendarDate).length === 0 ? (
                    <div className="text-center py-12 text-[#7C7873] text-xs font-mono bg-black/20 rounded-lg border border-dashed border-white/5">
                      Nenhum serviço técnico programado para esta data.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {serviceOrders
                        .filter(o => o.dateScheduled === selectedCalendarDate)
                        .map((os) => (
                          <div 
                            key={os.id} 
                            className="bg-black/60 border border-white/5 p-4 rounded-xl flex space-x-4 hover:border-[#c5a059]/40 transition text-left relative group"
                          >
                            <div className="bg-[#121212] border border-white/5 p-3 rounded-lg flex flex-col justify-center items-center text-center w-20 flex-shrink-0 font-mono">
                              <span className="text-[9px] uppercase text-[#7C7873]">Horário</span>
                              <span className="text-xs font-bold text-white mt-1">{os.timeRange.split(' ')[0]}</span>
                            </div>
                            <div className="flex-1 space-y-1 overflow-hidden pr-10">
                              <div className="flex justify-between items-center">
                                <span className="text-[9px] font-mono text-[#c5a059]">{os.id}</span>
                                <PremiumBadge label={os.status} type={os.status === 'Finalizado' ? 'success' : 'warning'} />
                              </div>
                              <p className="text-xs font-bold text-white truncate">{os.serviceName}</p>
                              <p className="text-[10px] text-stone-300 truncate">📍 {os.clientName}</p>
                              <p className="text-[10px] text-stone-400 truncate">🏠 {os.location || 'Sem endereço'}</p>
                              <p className="text-[10px] font-mono text-[#7C7873] pt-1">Responsável: {os.teamName}</p>
                            </div>
                            {/* Fast edit button inside calendar entry */}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingOS(os);
                                setIsEditOSModalOpen(true);
                              }}
                              className="absolute top-4 right-4 bg-white/5 hover:bg-[#c5a059] text-white hover:text-black border border-white/10 rounded p-1.5 transition opacity-60 group-hover:opacity-100 cursor-pointer"
                              title="Reescrever/Editar Agenda"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              </Card>
            </div>
          )}

          {/* 7. FLUXO FINANCEIRO TAB */}
          {activeTab === 'finance' && (
            <div className="space-y-5" id="tab-finance-view">
              {/* Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <input type="month" value={finMonth} onChange={e => setFinMonth(e.target.value)} className="bg-[#1a1a1a] border border-white/10 rounded-lg text-xs py-2 px-3 text-white" />
                  <div className="flex bg-[#121212] border border-white/10 rounded-lg overflow-hidden">
                    {(['all', 'receber', 'pagar'] as const).map(t => (
                      <button key={t} onClick={() => setFinType(t)} className={`text-[10px] font-mono uppercase px-3 py-2 transition cursor-pointer ${finType === t ? 'bg-[#c5a059] text-black font-bold' : 'text-stone-400 hover:text-white'}`}>
                        {t === 'all' ? 'Tudo' : t === 'receber' ? 'Receitas' : 'Despesas'}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button onClick={lancarRecorrentes} className="text-[11px] font-mono px-3 py-2 rounded-lg border border-white/10 text-stone-300 hover:bg-white/5 transition cursor-pointer">Lançar fixas do mês</button>
                  <button onClick={() => openNewFinance('receber')} className="text-[11px] font-mono font-bold px-3 py-2 rounded-lg bg-emerald-600 text-white hover:bg-emerald-500 transition cursor-pointer">+ Receita</button>
                  <button onClick={() => openNewFinance('pagar')} className="text-[11px] font-mono font-bold px-3 py-2 rounded-lg bg-red-600/90 text-white hover:bg-red-500 transition cursor-pointer">+ Despesa</button>
                </div>
              </div>

              {/* KPIs do mês */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <Card>
                  <span className="text-[9px] uppercase font-mono text-stone-400 tracking-wider block mb-1">Recebido no mês</span>
                  <p className="text-lg font-mono font-bold text-emerald-400">{recebidoMes.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
                </Card>
                <Card>
                  <span className="text-[9px] uppercase font-mono text-stone-400 tracking-wider block mb-1">Pago no mês</span>
                  <p className="text-lg font-mono font-bold text-red-400">{pagoMes.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
                </Card>
                <Card>
                  <span className="text-[9px] uppercase font-mono text-stone-400 tracking-wider block mb-1">Saldo do mês</span>
                  <p className={`text-lg font-mono font-bold ${saldoMes >= 0 ? 'text-white' : 'text-red-400'}`}>{saldoMes.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
                </Card>
                <Card>
                  <span className="text-[9px] uppercase font-mono text-stone-400 tracking-wider block mb-1">Em aberto</span>
                  <p className="text-[11px] font-mono text-emerald-300">A receber: {aReceberAberto.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
                  <p className="text-[11px] font-mono text-red-300">A pagar: {aPagarAberto.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
                </Card>
              </div>

              {vencidos.length > 0 && (
                <div className="bg-red-950/30 border border-red-900/40 rounded-xl p-3 text-xs text-red-300 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span><strong>{vencidos.length}</strong> lançamento(s) vencido(s), somando <strong>{vencidos.reduce((s, f) => s + f.amount, 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</strong>.</span>
                </div>
              )}

              {/* Tabela do mês */}
              <Card>
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-serif text-base font-medium text-white">Lançamentos de {finMonth.split('-').reverse().join('/')}</h3>
                  <span className="text-[10px] font-mono text-stone-500">{finOfMonth.length} item(ns)</span>
                </div>
                {finOfMonth.length === 0 ? (
                  <p className="text-xs text-stone-500 text-center py-8">Nenhum lançamento neste mês. Use <strong className="text-[#c5a059]">+ Receita</strong> ou <strong className="text-[#c5a059]">+ Despesa</strong>.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-white/10 text-stone-400 uppercase text-[10px] font-mono">
                          <th className="py-2.5 px-3">Descrição</th>
                          <th className="py-2.5 px-3">Categoria</th>
                          <th className="py-2.5 px-3">Vencimento</th>
                          <th className="py-2.5 px-3 text-right">Valor</th>
                          <th className="py-2.5 px-3 text-center">Status</th>
                          <th className="py-2.5 px-3 text-center">Ações</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {finOfMonth.map(f => {
                          const st = effStatus(f);
                          const badgeType = st === 'Pago total' ? 'success' : st === 'Vencido' ? 'critical' : 'warning';
                          return (
                            <tr key={f.id} className="hover:bg-white/5">
                              <td className="py-2.5 px-3">
                                <span className={`mr-1.5 ${f.type === 'receber' ? 'text-emerald-400' : 'text-red-400'}`}>{f.type === 'receber' ? '▲' : '▼'}</span>
                                <span className="text-white">{f.description}</span>
                                {f.recurring && <span className="ml-1.5 text-[8px] font-mono uppercase bg-white/5 text-stone-400 px-1.5 py-0.5 rounded">fixa</span>}
                              </td>
                              <td className="py-2.5 px-3 text-stone-400">{f.category}</td>
                              <td className="py-2.5 px-3 text-stone-300">{f.dueDate.split('-').reverse().join('/')}</td>
                              <td className={`py-2.5 px-3 text-right font-mono font-bold ${f.type === 'receber' ? 'text-emerald-300' : 'text-red-300'}`}>{f.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                              <td className="py-2.5 px-3 text-center"><PremiumBadge label={st} type={badgeType as any} /></td>
                              <td className="py-2.5 px-3">
                                <div className="flex items-center justify-center gap-1.5">
                                  {st !== 'Pago total' && (
                                    <select
                                      onChange={e => { if (e.target.value) onUpdateFinanceStatus(f.id, 'Pago total', e.target.value as FinanceRecord['paymentMethod']); }}
                                      defaultValue=""
                                      className="bg-emerald-600/20 text-emerald-300 border border-emerald-600/30 rounded text-[10px] py-1 px-1.5 cursor-pointer"
                                      title="Marcar como pago"
                                    >
                                      <option value="">Receber/Pagar ✓</option>
                                      <option value="PIX">via PIX</option>
                                      <option value="Dinheiro">Dinheiro</option>
                                      <option value="Cartão de crédito">Cartão</option>
                                      <option value="Boleto">Boleto</option>
                                      <option value="Transferência bancária">Transferência</option>
                                    </select>
                                  )}
                                  <button onClick={() => openEditFinance(f)} className="text-stone-400 hover:text-[#c5a059] cursor-pointer" title="Editar"><Edit className="w-3.5 h-3.5" /></button>
                                  <button onClick={() => { if (confirm('Excluir este lançamento?')) onDeleteFinanceRecord(f.id); }} className="text-stone-400 hover:text-red-400 cursor-pointer" title="Excluir"><Trash2 className="w-3.5 h-3.5" /></button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>
            </div>
          )}

          {activeTab === 'permissions' && (
            <div className="space-y-8 animate-fade" id="tab-permissions-view">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <p className="text-xs font-mono uppercase text-[#c5a059] tracking-wider">Segurança & Governança</p>
                  <h2 className="font-serif text-2xl font-light text-stone-900">Matriz de Permissões de Equipe</h2>
                  <p className="text-xs text-stone-500 mt-1">Conceda acessos cirúrgicos e libere portais com base no perfil de cada colaborador.</p>
                </div>
                <LuxuryButton variant="gold" onClick={() => setIsNewStaffModalOpen(true)}>
                  <Plus className="w-4 h-4 mr-2 inline-block" /> Autorizar Colaborador
                </LuxuryButton>
              </div>

              {/* KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card className="bg-white border-stone-200 text-[#121212]">
                  <span className="text-[10px] font-mono text-[#7C7873] block uppercase tracking-wider mb-1">Total de Membros</span>
                  <p className="text-2xl font-serif text-[#121212] font-semibold">{staffUsers.length}</p>
                </Card>
                <Card className="bg-white border-stone-200 text-[#121212]">
                  <span className="text-[10px] font-mono text-[#7C7873] block uppercase tracking-wider mb-1">Administradores</span>
                  <p className="text-2xl font-serif text-green-700 font-semibold">{staffUsers.filter(u => u.role === 'admin').length}</p>
                </Card>
                <Card className="bg-white border-stone-200 text-[#121212]">
                  <span className="text-[10px] font-mono text-[#7C7873] block uppercase tracking-wider mb-1">Especialistas</span>
                  <p className="text-2xl font-serif text-amber-600 font-semibold">{staffUsers.filter(u => u.role === 'employee').length}</p>
                </Card>
                <Card className="bg-white border-stone-200 text-[#121212]">
                  <span className="text-[10px] font-mono text-[#7C7873] block uppercase tracking-wider mb-1">Sessões Blindadas</span>
                  <p className="text-2xl font-serif text-[#c5a059] font-semibold">AES-256 SSL</p>
                </Card>
              </div>

              {/* Staff Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {staffUsers.map((user) => {
                  return (
                    <Card key={user.id} className="bg-white border border-stone-200 hover:border-[#c5a059]/50 transition group duration-300 !p-6" id={`staff-card-${user.id}`}>
                      <div className="flex justify-between items-start mb-6">
                        <div className="flex items-center space-x-3.5">
                          <div className="w-12 h-12 rounded-full bg-[#c5a059]/10 text-[#c5a059] flex items-center justify-center text-sm font-bold font-mono border border-[#c5a059]/30">
                            {user.name.slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-serif text-base text-stone-900 font-medium">{user.name}</h3>
                              <span className={`px-2 py-0.5 rounded text-[8px] font-mono font-bold tracking-wider ${
                                user.role === 'admin' ? 'bg-green-100 text-green-800' : 'bg-[#e5dfd3] text-[#8e6d2a]'
                              }`}>
                                {user.role === 'admin' ? 'ADMINISTRADOR' : 'TÉCNICO / STAFF'}
                              </span>
                            </div>
                            <p className="text-xs text-stone-500 font-mono mt-0.5">{user.email}</p>
                          </div>
                        </div>

                        {/* Status Toggle */}
                        <div className="flex items-center space-x-1.5 bg-stone-50 p-1 px-2 rounded border border-stone-200">
                          <span className={`w-2 h-2 rounded-full ${user.status === 'Ativo' ? 'bg-emerald-500 animation-pulse' : 'bg-red-500'}`} />
                          <select
                            value={user.status}
                            onChange={(e) => {
                              onUpdateStaffUser({ ...user, status: e.target.value as any });
                              triggerToast(`Status do colaborador atualizado para ${e.target.value}.`, 'success');
                            }}
                            className="bg-transparent text-[11px] font-mono text-stone-600 focus:outline-none cursor-pointer"
                          >
                            <option value="Ativo">Cooperando (Ativo)</option>
                            <option value="Inativo">Suspenso</option>
                          </select>
                        </div>
                      </div>

                      {/* Permissions Matrix */}
                      <div className="border-t border-stone-100 pt-5 mt-5">
                        <div className="flex justify-between items-center mb-4">
                          <h4 className="text-[10px] font-mono uppercase tracking-widest text-stone-500 font-bold">Matriz de Acessos ao Backoffice</h4>
                          <span className="text-[9px] font-mono text-[#c5a059]">clique para conceder</span>
                        </div>

                        {user.role === 'admin' ? (
                          <div className="bg-stone-50 border border-[#c5a059]/20 p-4 rounded-xl flex items-start space-x-3">
                            <Shield className="w-5 h-5 text-[#c5a059] mt-0.5 flex-shrink-0" />
                            <div>
                              <p className="text-xs font-mono text-stone-900 font-bold">ACESSO TOTAL ADMINISTRADOR</p>
                              <p className="text-[10px] text-stone-500 mt-1 leading-relaxed">Este perfil de Administrador possui prerrogativa irrestrita a todos os módulos, relatórios financeiros e controle de credenciais da equipe.</p>
                            </div>
                          </div>
                        ) : (
                          <div className="grid grid-cols-2 gap-2.5">
                            {[
                              { key: 'dashboard', label: 'Painel KPI / Analytics' },
                              { key: 'crm', label: 'Gestão CRM Clientes' },
                              { key: 'services', label: 'Editar Catálogo Serviços' },
                              { key: 'quotes', label: 'Orçamentos / Propostas' },
                              { key: 'orders', label: 'Executar Ordens de Serviço' },
                              { key: 'calendar', label: 'Editar Agenda / Datas' },
                              { key: 'finance', label: 'Financeiro / Caixa' },
                              { key: 'permissions', label: 'Gerenciar Acessos Team' }
                            ].map((perm) => {
                              const hasPerm = user.permissions[perm.key as keyof typeof user.permissions];
                              return (
                                <button
                                  key={perm.key}
                                  type="button"
                                  onClick={() => {
                                    const updatedPerms = { ...user.permissions, [perm.key]: !hasPerm };
                                    onUpdateStaffUser({ ...user, permissions: updatedPerms });
                                    triggerToast(`Acesso "${perm.label}" de ${user.name} foi reconfigurado com sucesso!`, 'info');
                                  }}
                                  className={`flex items-center justify-between p-2 rounded-lg border text-left font-mono text-[10px] uppercase transition cursor-pointer ${
                                    hasPerm
                                      ? 'bg-neutral-900 border-neutral-950 text-[#c5a059] font-bold shadow-sm'
                                      : 'bg-stone-50/50 hover:bg-stone-100 border-[#E9E6E0] text-stone-500'
                                  }`}
                                >
                                  <span>{perm.label}</span>
                                  {hasPerm ? <CheckSquare className="w-3.5 h-3.5 text-[#c5a059]" /> : <Square className="w-3.5 h-3.5 text-stone-300" />}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </Card>
                  );
                })}
              </div>
            </div>
          )}

          {/* ───────────── MENSAGENS & SOLICITAÇÕES ───────────── */}
          {activeTab === 'messages' && (() => {
            const convMap = new Map<string, { clientId: string; last: ChatMessage; clientName: string; clientNew: boolean }>();
            chatMessages.forEach(m => {
              const cli = clients.find(c => c.id === m.clientId);
              const prev = convMap.get(m.clientId);
              convMap.set(m.clientId, {
                clientId: m.clientId,
                last: m,
                clientName: cli?.name || m.senderName || 'Cliente',
                clientNew: m.sender === 'client',
              });
              if (prev && prev.last.timestamp > m.timestamp) convMap.set(m.clientId, prev);
            });
            const conversations = Array.from(convMap.values()).sort((a, b) => (a.last.timestamp < b.last.timestamp ? 1 : -1));
            const selected = activeChatClientId;
            const selMsgs = chatMessages.filter(m => m.clientId === selected);
            const selName = conversations.find(c => c.clientId === selected)?.clientName || 'Cliente';
            const sendReply = () => {
              if (!crmDirectChatMessage.trim() || !selected) return;
              onAddChatMessage({
                id: `staff-msg-${Date.now()}`,
                clientId: selected,
                sender: 'staff',
                senderName: loggedStaff.name || 'Atendimento',
                message: crmDirectChatMessage.trim(),
                timestamp: new Date().toISOString(),
              });
              setCrmDirectChatMessage('');
              triggerToast('Resposta enviada ao cliente!', 'success');
            };
            const aiSuggest = async () => {
              if (!selected || aiLoading) return;
              setAiLoading(true);
              try {
                const comp = getCompany();
                const token = localStorage.getItem('caro_token') || '';
                const r = await fetch('/api/ai', {
                  method: 'POST',
                  headers: { 'content-type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
                  body: JSON.stringify({ mode: 'reply', company: comp.name, contact: comp.contactName || comp.name, history: selMsgs.slice(-8) }),
                });
                const data = await r.json();
                if (r.ok && data.text) { setCrmDirectChatMessage(data.text); triggerToast('Sugestão da IA pronta — revise e envie.', 'success'); }
                else triggerToast(data.error || 'IA indisponível no momento.', 'error');
              } catch { triggerToast('Falha ao falar com a IA.', 'error'); }
              finally { setAiLoading(false); }
            };
            return (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5" style={{ minHeight: '70vh' }}>
                {/* Lista de conversas */}
                <div className="lg:col-span-4 space-y-2">
                  <p className="text-[10px] uppercase font-mono tracking-wider text-stone-400 mb-2">Conversas ({conversations.length})</p>
                  {conversations.length === 0 ? (
                    <div className="bg-[#121212] border border-white/5 rounded-xl p-6 text-center">
                      <MessageSquare className="w-7 h-7 text-stone-600 mx-auto mb-2" />
                      <p className="text-xs text-stone-500">Nenhuma mensagem ainda. Quando um cliente fizer uma solicitação pelo app, ela aparece aqui.</p>
                    </div>
                  ) : conversations.map(c => (
                    <button
                      key={c.clientId}
                      onClick={() => setActiveChatClientId(c.clientId)}
                      className={`w-full text-left p-3 rounded-xl border transition cursor-pointer ${selected === c.clientId ? 'bg-[#c5a059]/10 border-[#c5a059]/40' : 'bg-[#121212] border-white/5 hover:border-white/15'}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-white truncate">{c.clientName}</span>
                        {c.clientNew && <span className="text-[8px] font-mono uppercase bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded-full shrink-0">novo</span>}
                      </div>
                      <p className="text-[11px] text-stone-400 truncate mt-0.5">{c.last.message}</p>
                      <p className="text-[9px] font-mono text-stone-600 mt-1">{new Date(c.last.timestamp).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</p>
                    </button>
                  ))}
                </div>

                {/* Conversa selecionada */}
                <div className="lg:col-span-8">
                  {!selected ? (
                    <div className="h-full min-h-[300px] bg-[#121212] border border-white/5 rounded-xl flex flex-col items-center justify-center text-center p-8">
                      <MessageSquare className="w-9 h-9 text-stone-600 mb-3" />
                      <p className="text-sm text-stone-400">Selecione uma conversa para ler as mensagens e responder.</p>
                    </div>
                  ) : (
                    <div className="bg-[#121212] border border-[#c5a059]/20 rounded-xl flex flex-col h-full">
                      <div className="flex items-center justify-between border-b border-white/5 p-4">
                        <div className="flex items-center gap-2">
                          <MessageSquare className="w-4 h-4 text-[#c5a059]" />
                          <h4 className="text-sm font-semibold text-white">{selName}</h4>
                        </div>
                        <button onClick={() => setActiveTab('crm')} className="text-[10px] font-mono text-[#c5a059] hover:underline cursor-pointer">Ver ficha →</button>
                      </div>
                      <div className="flex-1 space-y-3 overflow-y-auto p-4 bg-black/30 font-sans text-xs" style={{ maxHeight: '52vh' }}>
                        {selMsgs.length === 0 ? (
                          <p className="text-stone-500 text-center py-6">Sem mensagens nesta conversa.</p>
                        ) : selMsgs.map(msg => (
                          <div key={msg.id} className={`p-3 rounded-lg max-w-[85%] ${msg.sender === 'client' ? 'bg-[#1e1e1e] border border-white/5 mr-auto' : 'bg-[#c5a059]/10 border border-[#c5a059]/20 ml-auto'}`}>
                            <div className="flex items-center justify-between mb-1 text-[9px] opacity-75">
                              <span className={msg.sender === 'client' ? 'text-sky-300' : 'text-[#c5a059]'}>{msg.senderName}</span>
                              <span className="text-stone-400">{new Date(msg.timestamp).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</span>
                            </div>
                            <p className="text-white break-words leading-relaxed">{msg.message}</p>
                          </div>
                        ))}
                      </div>
                      <div className="p-4 border-t border-white/5 space-y-2">
                        <button
                          onClick={aiSuggest}
                          disabled={aiLoading}
                          className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-[#c5a059] border border-[#c5a059]/30 bg-[#c5a059]/5 px-2.5 py-1.5 rounded-lg hover:bg-[#c5a059]/15 transition cursor-pointer disabled:opacity-50"
                        >
                          <Sparkles className="w-3.5 h-3.5" /> {aiLoading ? 'Gerando…' : 'Sugerir resposta com IA'}
                        </button>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={crmDirectChatMessage}
                            onChange={e => setCrmDirectChatMessage(e.target.value)}
                            onKeyDown={e => { if (e.key === 'Enter') sendReply(); }}
                            placeholder="Responder ao cliente…"
                            className="flex-1 bg-black text-sm text-white border border-white/10 px-3 py-2.5 rounded-lg focus:outline-none focus:border-[#c5a059]"
                          />
                          <button onClick={sendReply} className="bg-[#c5a059] text-black font-semibold text-xs px-4 rounded-lg flex items-center gap-1.5 hover:bg-[#b08e4d] transition cursor-pointer">
                            <Send className="w-3.5 h-3.5" /> Enviar
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })()}

          {/* ───────────── COMO USAR (TUTORIAL) ───────────── */}
          {activeTab === 'tutorial' && (
            <Tutorial onNavigate={(t) => setActiveTab(t as any)} />
          )}

          {/* ───────────── SOBRE NÓS (CA.RO TECH) ───────────── */}
          {activeTab === 'about' && (
            <div className="max-w-3xl mx-auto space-y-6">
              <div className="relative overflow-hidden rounded-2xl border border-[#c5a059]/30 bg-gradient-to-br from-[#161616] to-[#0d0d0d] p-8">
                <div className="absolute top-0 right-0 p-8 opacity-10"><Sparkles className="w-44 h-44 text-[#c5a059]" /></div>
                <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#c5a059]">Desenvolvido por</span>
                <h2 className="font-serif text-4xl text-white mt-1">CA.RO TECH</h2>
                <p className="text-sm text-stone-400 mt-3 max-w-xl leading-relaxed">
                  Tecnologia sob medida para negócios que querem crescer com organização e inteligência.
                  Criamos sistemas de gestão de alta performance, com Inteligência Artificial integrada,
                  do atendimento ao financeiro.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <a href="https://caroimage.com/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#c5a059] text-black text-xs font-mono font-bold uppercase tracking-wider hover:bg-[#d4b06a] transition cursor-pointer">
                    Nosso Site <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                  <span className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-white/10 text-stone-300 text-xs font-mono">
                    <MapPin className="w-3.5 h-3.5 text-[#c5a059]" /> Alphaville · Barueri — SP
                  </span>
                </div>
              </div>

              {/* Tecnologia proprietária */}
              <div className="bg-[#121212] border border-white/5 rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2.5 rounded-xl bg-[#c5a059]/10 border border-[#c5a059]/30"><Award className="w-5 h-5 text-[#c5a059]" /></div>
                  <div>
                    <h3 className="font-serif text-xl text-white">Tecnologia CA.RO Cortex™</h3>
                    <p className="text-[10px] font-mono uppercase tracking-wider text-[#c5a059]">Motor de Gestão Inteligente · Exclusivo CA.RO TECH</p>
                  </div>
                </div>
                <p className="text-sm text-stone-400 leading-relaxed">
                  O <strong className="text-white">CA.RO Cortex™</strong> é o núcleo proprietário que orquestra,
                  em tempo real, CRM, financeiro, atendimento e Inteligência Artificial generativa em um só cérebro digital.
                  Cada solicitação do cliente, cada orçamento e cada lançamento financeiro é processado e sincronizado
                  instantaneamente entre todos os dispositivos — com a IA aprendendo o tom do seu negócio para responder,
                  cadastrar e organizar por você.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-5">
                  {[
                    { t: 'Sincronização total', d: 'Mesmos dados em todos os aparelhos, na hora.' },
                    { t: 'IA generativa', d: 'Responde clientes e gerencia cadastros por comando.' },
                    { t: 'Segurança bancária', d: 'Acesso por token e dados criptografados.' },
                  ].map((f, i) => (
                    <div key={i} className="bg-[#1a1a1a] border border-white/5 rounded-xl p-4">
                      <p className="text-sm font-semibold text-[#c5a059]">{f.t}</p>
                      <p className="text-[11px] text-stone-400 mt-1 leading-relaxed">{f.d}</p>
                    </div>
                  ))}
                </div>
              </div>

              <p className="text-center text-[11px] font-mono text-stone-500">
                © 2026 CA.RO TECH · Alphaville, Barueri — SP · <a href="https://caroimage.com/" target="_blank" rel="noopener noreferrer" className="text-[#c5a059] hover:underline">caroimage.com</a>
              </p>
            </div>
          )}

          {/* ───────────── CONFIGURAÇÕES DA EMPRESA ───────────── */}
          {activeTab === 'settings' && (
            <div className="max-w-3xl mx-auto space-y-6">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-[#c5a059]/10 border border-[#c5a059]/30">
                  <Building2 className="w-5 h-5 text-[#c5a059]" />
                </div>
                <div>
                  <h2 className="font-serif text-xl text-white">Dados da Empresa</h2>
                  <p className="text-xs text-stone-400 mt-0.5">Logo, foto, CNPJ e contatos — aparecem nos orçamentos em PDF e no WhatsApp.</p>
                </div>
              </div>

              {/* Logo + Foto */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-[#121212] border border-white/5 rounded-xl p-5">
                  <p className="text-[10px] uppercase font-mono tracking-wider text-stone-400 mb-3">Logo da empresa</p>
                  <div className="flex items-center gap-4">
                    {company.logoDataUrl ? (
                      <img src={company.logoDataUrl} alt="Logo" className="h-20 w-20 object-contain rounded-lg bg-white/5 p-1.5 border border-white/10" />
                    ) : (
                      <div className="h-20 w-20 rounded-lg flex items-center justify-center text-2xl font-serif font-bold" style={{ background: company.accent, color: '#000' }}>
                        {(company.name || 'CA').slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div className="space-y-2">
                      <label className="inline-flex items-center gap-2 text-[11px] font-mono px-3 py-2 rounded-lg bg-[#c5a059] text-black font-bold cursor-pointer hover:bg-[#d4b06a] transition">
                        <UploadCloud className="w-4 h-4" /> Enviar logo
                        <input type="file" accept="image/*" className="hidden" onChange={e => handleCompanyImage('logoDataUrl', e.target.files?.[0])} />
                      </label>
                      {company.logoDataUrl && (
                        <button onClick={() => patchCompany({ logoDataUrl: '' })} className="block text-[10px] font-mono text-red-400 hover:text-red-300 cursor-pointer">Remover</button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="bg-[#121212] border border-white/5 rounded-xl p-5">
                  <p className="text-[10px] uppercase font-mono tracking-wider text-stone-400 mb-3">Foto (fachada / responsável)</p>
                  <div className="flex items-center gap-4">
                    {company.photoDataUrl ? (
                      <img src={company.photoDataUrl} alt="Foto" className="h-20 w-20 object-cover rounded-lg border border-white/10" />
                    ) : (
                      <div className="h-20 w-20 rounded-lg flex items-center justify-center bg-white/5 border border-white/10 border-dashed">
                        <ImageIcon className="w-6 h-6 text-stone-500" />
                      </div>
                    )}
                    <div className="space-y-2">
                      <label className="inline-flex items-center gap-2 text-[11px] font-mono px-3 py-2 rounded-lg bg-[#1e1e1e] text-white border border-white/10 font-bold cursor-pointer hover:bg-[#2a2a2a] transition">
                        <UploadCloud className="w-4 h-4" /> Enviar foto
                        <input type="file" accept="image/*" className="hidden" onChange={e => handleCompanyImage('photoDataUrl', e.target.files?.[0])} />
                      </label>
                      {company.photoDataUrl && (
                        <button onClick={() => patchCompany({ photoDataUrl: '' })} className="block text-[10px] font-mono text-red-400 hover:text-red-300 cursor-pointer">Remover</button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Campos */}
              <div className="bg-[#121212] border border-white/5 rounded-xl p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { key: 'name', label: 'Nome da empresa', ph: 'CA.RO TECH', full: true },
                  { key: 'contactName', label: 'Nome do responsável (botão "Falar com…")', ph: 'Ex: Roni', full: true },
                  { key: 'document', label: 'CNPJ / CPF', ph: '00.000.000/0001-00' },
                  { key: 'phone', label: 'Telefone / WhatsApp', ph: '(00) 90000-0000' },
                  { key: 'email', label: 'E-mail', ph: 'contato@empresa.com.br' },
                  { key: 'website', label: 'Site', ph: 'suaempresa.com.br' },
                  { key: 'pixKey', label: 'Chave PIX (para cobranças)', ph: 'CPF, e-mail, telefone ou aleatória', full: true },
                  { key: 'address', label: 'Endereço', ph: 'Rua, número, bairro', full: true },
                  { key: 'city', label: 'Cidade / UF', ph: 'São Paulo, SP' },
                ].map(f => (
                  <div key={f.key} className={f.full ? 'md:col-span-2' : ''}>
                    <label className="block text-[10px] uppercase font-mono tracking-wider text-stone-400 mb-1">{f.label}</label>
                    <input
                      type="text"
                      placeholder={f.ph}
                      value={(company as any)[f.key] || ''}
                      onChange={e => patchCompany({ [f.key]: e.target.value } as Partial<CompanyProfile>)}
                      className="w-full bg-[#1a1a1a] border border-white/10 rounded-lg text-sm py-2.5 px-3 text-white focus:outline-none focus:border-[#c5a059]"
                    />
                  </div>
                ))}
                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-stone-400 mb-1">Cor de destaque</label>
                  <div className="flex items-center gap-2">
                    <input type="color" value={company.accent} onChange={e => patchCompany({ accent: e.target.value })} className="h-10 w-14 bg-transparent border border-white/10 rounded cursor-pointer" />
                    <input value={company.accent} onChange={e => patchCompany({ accent: e.target.value })} className="flex-1 bg-[#1a1a1a] border border-white/10 rounded-lg text-sm py-2.5 px-3 text-white focus:outline-none focus:border-[#c5a059]" />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between flex-wrap gap-3">
                <p className="text-[11px] text-stone-500 font-mono">Salvo neste dispositivo. Use o painel do desenvolvedor para backup completo.</p>
                <LuxuryButton variant="gold" onClick={handleSaveCompany}>
                  <Save className="w-4 h-4 inline mr-1.5" /> Salvar Configurações
                </LuxuryButton>
              </div>

              {/* ───────── ACESSO DO CLIENTE (QR + CPF) ───────── */}
              <div className="bg-[#121212] border border-white/5 rounded-xl p-5 mt-2">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2.5 rounded-xl bg-[#c5a059]/10 border border-[#c5a059]/30">
                    <QrCode className="w-5 h-5 text-[#c5a059]" />
                  </div>
                  <div>
                    <h3 className="font-serif text-lg text-white">Acesso do Cliente (QR Code)</h3>
                    <p className="text-xs text-stone-400 mt-0.5">O cliente escaneia o QR, digita o CPF cadastrado e entra direto no portal dele para acompanhar serviços e fazer solicitações.</p>
                  </div>
                </div>

                <div className="flex flex-col md:flex-row items-center gap-6">
                  <div className="bg-white p-3 rounded-xl shrink-0">
                    {clientQr
                      ? <img src={clientQr} alt="QR de acesso do cliente" className="w-44 h-44" />
                      : <div className="w-44 h-44 flex items-center justify-center text-stone-400 text-xs">Gerando…</div>}
                  </div>
                  <div className="flex-1 space-y-3 w-full">
                    <div>
                      <label className="block text-[10px] uppercase font-mono tracking-wider text-stone-400 mb-1">Link de acesso do cliente</label>
                      <div className="flex items-center gap-2">
                        <input readOnly value={clientAccessUrl} className="flex-1 bg-[#1a1a1a] border border-white/10 rounded-lg text-xs py-2.5 px-3 text-stone-200 font-mono" />
                        <button onClick={copyClientLink} className="text-[11px] font-mono px-3 py-2.5 rounded-lg bg-[#1e1e1e] border border-white/10 text-white hover:bg-[#2a2a2a] transition cursor-pointer whitespace-nowrap">Copiar</button>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button onClick={printClientQr} className="text-[11px] font-mono px-3 py-2 rounded-lg bg-[#c5a059] text-black font-bold hover:bg-[#d4b06a] transition cursor-pointer">Imprimir QR</button>
                      <a href={clientQr || '#'} download="qr-acesso-cliente.png" className="text-[11px] font-mono px-3 py-2 rounded-lg bg-[#1e1e1e] border border-white/10 text-white hover:bg-[#2a2a2a] transition cursor-pointer">Baixar PNG</a>
                    </div>
                    <p className="text-[11px] text-stone-500 leading-relaxed">
                      Cole esse QR no balcão, no orçamento ou no WhatsApp. Cadastre o cliente em <strong className="text-[#c5a059] cursor-pointer" onClick={() => { setActiveTab('crm'); }}>Clientes</strong> com o CPF — é por ele que o cliente acessa.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* MODAL: REGISTRAR EQUIPE / CREDENCIAIS */}
      {isNewStaffModalOpen && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade">
          <div className="bg-[#121212] border border-[#c5a059]/40 rounded-xl max-w-md w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-white/5 pb-3">
              <h3 className="font-serif text-base font-semibold text-[#c5a059] uppercase tracking-wider">Autorizar Integrante de Equipe</h3>
              <button onClick={() => setIsNewStaffModalOpen(false)} className="cursor-pointer">
                <X className="w-5 h-5 text-stone-500 hover:text-white" />
              </button>
            </div>

            <form onSubmit={(e) => {
              e.preventDefault();
              if (!newStaffName || !newStaffEmail || !newStaffPassword) {
                triggerToast('Por favor, preencha todos os campos obrigatórios.', 'error');
                return;
              }
              if (staffUsers.length >= 4) {
                triggerToast('Limite de 4 usuários atingido no seu plano. Remova um usuário para adicionar outro.', 'error');
                return;
              }
              const newSt: StaffUser = {
                id: `st-${staffUsers.length + 1}`,
                name: newStaffName,
                email: newStaffEmail,
                login: (newStaffEmail.split('@')[0] || newStaffName).toLowerCase().replace(/\s+/g, ''),
                password: newStaffPassword,
                role: newStaffRole,
                status: 'Ativo',
                permissions: {
                  dashboard: true,
                  crm: newStaffRole === 'admin',
                  services: newStaffRole === 'admin',
                  quotes: newStaffRole === 'admin',
                  orders: true,
                  calendar: true,
                  finance: newStaffRole === 'admin',
                  permissions: newStaffRole === 'admin'
                }
              };
              onAddStaffUser(newSt);
              setIsNewStaffModalOpen(false);
              setNewStaffName('');
              setNewStaffEmail('');
              setNewStaffPassword('');
              triggerToast(`${newSt.name} cadastrado com sucesso! Ajuste as permissões na lista.`, 'success');
            }} className="space-y-4 text-xs font-mono">
              <div>
                <label className="block text-[10px] uppercase text-stone-400 mb-1">Nome Inteiro do Profissional *</label>
                <input 
                  type="text" 
                  required
                  value={newStaffName} 
                  onChange={(e) => setNewStaffName(e.target.value)}
                  placeholder="EX: Marcos Aurélio Santos" 
                  className="w-full bg-[#1c1c1c] border border-white/10 p-2.5 rounded-lg text-white font-sans focus:outline-none focus:border-[#c5a059]"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase text-stone-400 mb-1">E-mail de Login Corporativo *</label>
                <input 
                  type="email" 
                  required
                  value={newStaffEmail} 
                  onChange={(e) => setNewStaffEmail(e.target.value)}
                  placeholder="marcos@carotech.com" 
                  className="w-full bg-[#1c1c1c] border border-white/10 p-2.5 rounded-lg text-white font-sans focus:outline-none focus:border-[#c5a059]"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase text-stone-400 mb-1">Definir Senha Inicial *</label>
                <input 
                  type="password" 
                  required
                  value={newStaffPassword} 
                  onChange={(e) => setNewStaffPassword(e.target.value)}
                  placeholder="Defina uma senha segura" 
                  className="w-full bg-[#1c1c1c] border border-white/10 p-2.5 rounded-lg text-white font-sans focus:outline-none focus:border-[#c5a059]"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase text-stone-400 mb-1">Perfil Operacional de Vinculação</label>
                <select
                  value={newStaffRole}
                  onChange={(e) => setNewStaffRole(e.target.value as any)}
                  className="w-full bg-[#1c1c1c] border border-white/10 p-2.5 rounded-lg text-stone-300 font-sans focus:outline-none focus:border-[#c5a059]"
                >
                  <option value="employee">Técnico Operacional de Campo (Restrito)</option>
                  <option value="admin">Administrador Executivo (Acesso Pleno)</option>
                </select>
              </div>

              <div className="pt-3 border-t border-white/5 flex justify-end space-x-2">
                <button 
                  type="button"
                  onClick={() => setIsNewStaffModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-stone-400 hover:text-white font-mono text-[11px] uppercase cursor-pointer"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="bg-[#c5a059] hover:bg-[#8e6d2a] text-black font-semibold font-mono text-[11px] uppercase px-4 py-2 rounded-lg cursor-pointer"
                >
                  Autorizar Acesso
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: LANÇAMENTO FINANCEIRO */}
      {isFinanceModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-[#0f0f0f] rounded-2xl border border-[#c5a059]/30 max-w-md w-full p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-white/5 pb-3">
              <h3 className="font-serif text-base text-white">{editingFinanceId ? 'Editar lançamento' : finForm.type === 'receber' ? 'Nova receita' : 'Nova despesa'}</h3>
              <button onClick={() => setIsFinanceModalOpen(false)}><X className="w-5 h-5 text-stone-400 hover:text-white" /></button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button onClick={() => setFinForm({ ...finForm, type: 'receber' })} className={`py-2 rounded-lg text-xs font-mono uppercase cursor-pointer transition ${finForm.type === 'receber' ? 'bg-emerald-600 text-white font-bold' : 'bg-[#1a1a1a] text-stone-400 border border-white/10'}`}>Receita (entra)</button>
              <button onClick={() => setFinForm({ ...finForm, type: 'pagar' })} className={`py-2 rounded-lg text-xs font-mono uppercase cursor-pointer transition ${finForm.type === 'pagar' ? 'bg-red-600 text-white font-bold' : 'bg-[#1a1a1a] text-stone-400 border border-white/10'}`}>Despesa (sai)</button>
            </div>

            <div>
              <label className="block text-[10px] uppercase font-mono text-stone-400 mb-1">Descrição *</label>
              <input value={finForm.description} onChange={e => setFinForm({ ...finForm, description: e.target.value })} placeholder="Ex: Aluguel, Serviço cliente X, Material…" className="w-full bg-[#1a1a1a] border border-white/10 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-[#c5a059]" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] uppercase font-mono text-stone-400 mb-1">Valor (R$) *</label>
                <input value={finForm.amount} onChange={e => setFinForm({ ...finForm, amount: e.target.value })} inputMode="decimal" placeholder="0,00" className="w-full bg-[#1a1a1a] border border-white/10 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-[#c5a059]" />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-mono text-stone-400 mb-1">Vencimento</label>
                <input type="date" value={finForm.dueDate} onChange={e => setFinForm({ ...finForm, dueDate: e.target.value })} className="w-full bg-[#1a1a1a] border border-white/10 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-[#c5a059]" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] uppercase font-mono text-stone-400 mb-1">Categoria</label>
                <input value={finForm.category} onChange={e => setFinForm({ ...finForm, category: e.target.value })} placeholder={finForm.type === 'receber' ? 'Serviços, Vendas…' : 'Aluguel, Folha, Insumos…'} className="w-full bg-[#1a1a1a] border border-white/10 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-[#c5a059]" />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-mono text-stone-400 mb-1">Situação</label>
                <select value={finForm.status} onChange={e => setFinForm({ ...finForm, status: e.target.value as FinanceRecord['status'] })} className="w-full bg-[#1a1a1a] border border-white/10 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-[#c5a059]">
                  <option value="Aguardando pagamento">Em aberto</option>
                  <option value="Pago total">{finForm.type === 'receber' ? 'Já recebido' : 'Já pago'}</option>
                </select>
              </div>
            </div>

            {finForm.status === 'Pago total' && (
              <div>
                <label className="block text-[10px] uppercase font-mono text-stone-400 mb-1">Forma</label>
                <select value={finForm.paymentMethod} onChange={e => setFinForm({ ...finForm, paymentMethod: e.target.value })} className="w-full bg-[#1a1a1a] border border-white/10 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-[#c5a059]">
                  <option value="">Selecione…</option>
                  <option value="PIX">PIX</option>
                  <option value="Dinheiro">Dinheiro</option>
                  <option value="Cartão de crédito">Cartão de crédito</option>
                  <option value="Cartão de débito">Cartão de débito</option>
                  <option value="Boleto">Boleto</option>
                  <option value="Transferência bancária">Transferência</option>
                </select>
              </div>
            )}

            <label className="flex items-center gap-2 text-xs text-stone-300 cursor-pointer">
              <input type="checkbox" checked={finForm.recurring} onChange={e => setFinForm({ ...finForm, recurring: e.target.checked })} className="accent-[#c5a059]" />
              Lançamento fixo (repete todo mês — use "Lançar fixas do mês")
            </label>

            <div className="flex justify-end gap-2 pt-2 border-t border-white/5">
              <button onClick={() => setIsFinanceModalOpen(false)} className="px-4 py-2 text-stone-400 hover:text-white text-xs font-mono uppercase cursor-pointer">Cancelar</button>
              <LuxuryButton variant="gold" onClick={saveFinance}>{editingFinanceId ? 'Salvar' : 'Adicionar'}</LuxuryButton>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 1: NEW CLIENT */}
      {isNewClientModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-[#0f0f0f] rounded-2xl border border-[#c5a059]/30 max-w-lg w-full p-6 md:p-8 space-y-5 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-white/5 pb-3.5">
              <div>
                <h3 className="font-serif text-base font-light text-white tracking-wide">Cadastrar Novo Cliente</h3>
                <span className="text-[9px] uppercase font-mono tracking-wider text-stone-500 block mt-0.5">Cadastro integrado ao CRM e ao faturamento</span>
              </div>
              <button onClick={() => setIsNewClientModalOpen(false)}>
                <X className="w-5 h-5 text-stone-400 hover:text-white" />
              </button>
            </div>

            <form onSubmit={(e) => {
              e.preventDefault();
              const newCli: Client = {
                id: `cli-${clients.length + 1}`,
                name: newClient.name,
                document: newClient.document.trim(),
                phone: newClient.phone.trim(),
                whatsapp: newClient.phone.replace(/[^0-9]/g, ''),
                email: newClient.email.trim(),
                address: newClient.address.trim(),
                city: newClient.city.trim(),
                type: newClient.type,
                responsibleStaff: newClient.responsibleStaff,
                notes: newClient.notes,
                status: 'Ativo'
              };
              onAddClient(newCli);
              setIsNewClientModalOpen(false);
              setNewClient({
                name: '', document: '', phone: '', email: '', address: '', city: '',
                type: 'Premium', responsibleStaff: '', notes: ''
              });
              triggerToast('Cliente cadastrado com sucesso no CRM.', 'success');
            }} className="space-y-4 text-xs">
              
              <div>
                <label className="block text-[10px] uppercase font-mono tracking-wider text-[#c5a059] mb-1">Nome de Contrato ou Razão Social</label>
                <input 
                  required 
                  type="text" 
                  placeholder="Ex: Nome do cliente ou empresa"
                  className="w-full bg-[#141414] border border-white/10 rounded-lg p-2.5 text-white focus:outline-none focus:border-[#c5a059] font-sans transition-all" 
                  value={newClient.name} 
                  onChange={e=>setNewClient({...newClient, name: e.target.value})} 
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-stone-400 mb-1">CPF ou CNPJ Comercial</label>
                  <input 
                    required 
                    placeholder="Somente números ou com pontos" 
                    type="text" 
                    className="w-full bg-[#141414] border border-white/10 rounded-lg p-2.5 text-white focus:outline-none focus:border-[#c5a059] font-mono transition-all" 
                    value={newClient.document} 
                    onChange={e=>setNewClient({...newClient, document: e.target.value})} 
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-stone-400 mb-1">WhatsApp / Telefone</label>
                  <input 
                    required 
                    placeholder="Ex: (11) 99122-3344" 
                    type="text" 
                    className="w-full bg-[#141414] border border-white/10 rounded-lg p-2.5 text-white focus:outline-none focus:border-[#c5a059] font-sans transition-all" 
                    value={newClient.phone} 
                    onChange={e=>setNewClient({...newClient, phone: e.target.value})} 
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-stone-400 mb-1">E-mail Comercial de Faturamento</label>
                  <input 
                    required 
                    placeholder="Ex: cliente@email.com"
                    type="email" 
                    className="w-full bg-[#141414] border border-white/10 rounded-lg p-2.5 text-white focus:outline-none focus:border-[#c5a059] font-sans transition-all" 
                    value={newClient.email} 
                    onChange={e=>setNewClient({...newClient, email: e.target.value})} 
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-stone-400 mb-1">Cidade / Estado</label>
                  <input 
                    required 
                    placeholder="Ex: Bragança Paulista - SP" 
                    type="text" 
                    className="w-full bg-[#141414] border border-white/10 rounded-lg p-2.5 text-white focus:outline-none focus:border-[#c5a059] font-sans transition-all" 
                    value={newClient.city} 
                    onChange={e=>setNewClient({...newClient, city: e.target.value})} 
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-mono tracking-wider text-stone-400 mb-1">Endereço Completo / Local de Execução</label>
                <input 
                  required 
                  placeholder="Ex: Rod. Alkindar Monteiro Junqueira, Km 33.5" 
                  type="text" 
                  className="w-full bg-[#141414] border border-white/10 rounded-lg p-2.5 text-white focus:outline-none focus:border-[#c5a059] font-sans transition-all" 
                  value={newClient.address} 
                  onChange={e=>setNewClient({...newClient, address: e.target.value})} 
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-[#c5a059] mb-1">Tipo de Cliente</label>
                  <select
                    className="w-full bg-[#141414] border border-white/10 rounded-lg p-2.5 text-white focus:outline-none focus:border-[#c5a059] font-sans transition-all"
                    value={newClient.type}
                    onChange={e=>setNewClient({...newClient, type: e.target.value as any})}
                  >
                    <option value="Premium">Particular</option>
                    <option value="Corporate">Empresa / Corporativo</option>
                    <option value="VIP">Recorrente</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-stone-400 mb-1">Gestor Responsável</label>
                  <input 
                    type="text" 
                    className="w-full bg-[#141414] border border-white/10 rounded-lg p-2.5 text-white focus:outline-none focus:border-[#c5a059] font-sans transition-all" 
                    value={newClient.responsibleStaff} 
                    onChange={e=>setNewClient({...newClient, responsibleStaff: e.target.value})} 
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-mono tracking-wider text-stone-400 mb-1">Observações Técnico-Operacionais ou Requisitos Especiais</label>
                <textarea 
                  rows={2} 
                  placeholder="Ex: Entrada restrita após as 18h. Exige identificador visual."
                  className="w-full bg-[#141414] border border-white/10 rounded-lg p-2.5 text-white focus:outline-none focus:border-[#c5a059] font-sans transition-all resize-none" 
                  value={newClient.notes} 
                  onChange={e=>setNewClient({...newClient, notes: e.target.value})} 
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-white/5">
                <button
                  type="button"
                  onClick={() => setIsNewClientModalOpen(false)}
                  className="px-4 py-2 text-stone-400 hover:text-white font-mono uppercase tracking-wider text-[10px] cursor-pointer"
                >
                  Cancelar
                </button>
                <LuxuryButton variant="gold">Salvar Cliente</LuxuryButton>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: NEW SERVICE */}
      {isNewServiceModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-gray-300 max-w-md w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-gray-100 pb-3 font-serif">
              <h3 className="text-base font-bold text-gray-900">Novo Serviço</h3>
              <button onClick={() => setIsNewServiceModalOpen(false)}>
                <X className="w-5 h-5 text-gray-500 hover:text-black" />
              </button>
            </div>

            <form onSubmit={(e) => {
              e.preventDefault();
              const newSrv: Service = {
                id: `srv-${services.length + 1}`,
                name: newService.name.trim(),
                category: newService.category.trim() || 'Geral',
                description: newService.description.trim(),
                basePrice: Number(newService.basePrice),
                estimatedCost: Number(newService.estimatedCost) || 0,
                standardDuration: newService.standardDuration || '—',
                suggestedRecurrence: newService.suggestedRecurrence || 'Sem recorrência',
                checklistPreset: newService.checklistPreset.filter(c => c.trim() !== ''),
                responsibleTeam: newService.responsibleTeam || 'Equipe',
                materialsNeeded: newService.materialsNeeded,
                notes: newService.notes,
                status: 'Ativo'
              };
              onAddService(newSrv);
              setIsNewServiceModalOpen(false);
              setNewService({
                name: '', category: '', description: '', basePrice: 0, estimatedCost: 0,
                standardDuration: '', suggestedRecurrence: '',
                checklistPreset: ['', ''], responsibleTeam: '', materialsNeeded: '', notes: ''
              });
              triggerToast('Serviço cadastrado com sucesso.', 'success');
            }} className="space-y-3.5 text-xs text-left">
              <div>
                <label className="block text-[10px] uppercase font-mono text-gray-600 mb-1">Nome do Serviço *</label>
                <input required autoFocus type="text" placeholder="Ex: Instalação de painel solar" className="w-full bg-gray-50 border border-gray-300 rounded p-2" value={newService.name} onChange={e=>setNewService({...newService, name: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase font-mono text-gray-600 mb-1">Preço (R$) *</label>
                  <input required type="number" min={0} step="0.01" placeholder="0,00" className="w-full bg-gray-50 border border-gray-300 rounded p-2" value={newService.basePrice || ''} onChange={e=>setNewService({...newService, basePrice: Number(e.target.value)})} />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-mono text-gray-600 mb-1">Categoria</label>
                  <input type="text" placeholder="Opcional" className="w-full bg-gray-50 border border-gray-300 rounded p-2" value={newService.category} onChange={e=>setNewService({...newService, category: e.target.value})} />
                </div>
              </div>

              <details className="group">
                <summary className="text-[10px] uppercase font-mono text-amber-700 cursor-pointer hover:text-amber-900 select-none flex items-center gap-1">
                  <ChevronRight className="w-3 h-3 transition-transform group-open:rotate-90" /> Mais detalhes (opcional)
                </summary>
                <div className="space-y-3 pt-3">
                  <div>
                    <label className="block text-[10px] uppercase font-mono text-gray-600 mb-1">Descrição</label>
                    <textarea rows={2} className="w-full bg-gray-50 border border-gray-300 rounded p-2" value={newService.description} onChange={e=>setNewService({...newService, description: e.target.value})} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] uppercase font-mono text-gray-600 mb-1">Custo do insumo (R$)</label>
                      <input type="number" min={0} className="w-full bg-gray-50 border border-gray-300 rounded p-2" value={newService.estimatedCost || ''} onChange={e=>setNewService({...newService, estimatedCost: Number(e.target.value)})} />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-mono text-gray-600 mb-1">Duração</label>
                      <input placeholder="ex: 4h" type="text" className="w-full bg-gray-50 border border-gray-300 rounded p-2" value={newService.standardDuration} onChange={e=>setNewService({...newService, standardDuration: e.target.value})} />
                    </div>
                  </div>
                </div>
              </details>

              <div className="flex justify-end space-x-2 pt-2 border-t border-gray-100">
                <LuxuryButton variant="ghost" onClick={() => setIsNewServiceModalOpen(false)}>Cancelar</LuxuryButton>
                <LuxuryButton variant="gold">Salvar Serviço</LuxuryButton>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: NEW QUOTE FORM */}
      {isNewQuoteModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-gray-300 max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-gray-100 pb-3">
              <h3 className="font-serif text-base font-bold text-gray-900">Gerar Nova Proposta Comercial Premium</h3>
              <button onClick={() => setIsNewQuoteModalOpen(false)}>
                <X className="w-5 h-5 text-gray-500 hover:text-black" />
              </button>
            </div>

            <form onSubmit={handleCreateQuote} className="space-y-3.5 text-xs text-left">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase font-mono text-gray-600 mb-1">Nome do Cliente *</label>
                  <input
                    required
                    type="text"
                    placeholder="Ex: João da Silva"
                    className="w-full bg-gray-50 border border-gray-300 rounded p-2 font-semibold text-gray-950"
                    value={newQuote.clientName}
                    onChange={e=>setNewQuote({...newQuote, clientName: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-mono text-gray-600 mb-1">WhatsApp ou E-mail</label>
                  <input
                    type="text"
                    placeholder="(00) 90000-0000"
                    className="w-full bg-gray-50 border border-gray-300 rounded p-2"
                    value={newQuote.clientContact}
                    onChange={e=>setNewQuote({...newQuote, clientContact: e.target.value})}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[10px] uppercase font-mono text-[#121212] font-bold">Itens do Orçamento *</label>
                  <button
                    type="button"
                    onClick={() => setNewQuote({...newQuote, items: [...newQuote.items, { serviceId: '', name: '', category: 'Serviço', quantity: 1, unitPrice: 0 }]})}
                    className="text-[10px] font-mono text-amber-700 hover:text-amber-900 cursor-pointer flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> Adicionar item
                  </button>
                </div>
                <div className="p-3 bg-gray-50 border border-gray-200 rounded space-y-2.5">
                  {newQuote.items.length === 0 && (
                    <p className="text-[10px] font-mono text-gray-400 text-center py-2">Nenhum item. Adicione do catálogo ou crie um item livre.</p>
                  )}
                  {newQuote.items.map((item, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-1.5 items-center">
                      <div className="col-span-5">
                        <input
                          type="text"
                          placeholder="Descrição do serviço"
                          list="srv-catalog"
                          className="w-full bg-white border border-gray-300 rounded p-1.5 text-[11px]"
                          value={item.name}
                          onChange={(e) => {
                            const it = [...newQuote.items];
                            const match = services.find(s => s.name === e.target.value);
                            it[idx] = { ...it[idx], name: e.target.value,
                              category: match?.category || it[idx].category,
                              serviceId: match?.id || '',
                              unitPrice: match ? match.basePrice : it[idx].unitPrice };
                            setNewQuote({...newQuote, items: it});
                          }}
                        />
                      </div>
                      <div className="col-span-2">
                        <input type="number" min={1} title="Qtd" className="w-full bg-white border border-gray-300 rounded p-1.5 text-center text-[11px] font-bold"
                          value={item.quantity}
                          onChange={(e) => { const it=[...newQuote.items]; it[idx]={...it[idx], quantity: Math.max(1, Number(e.target.value))}; setNewQuote({...newQuote, items: it}); }} />
                      </div>
                      <div className="col-span-4">
                        <input type="number" min={0} step="0.01" title="Preço unitário" placeholder="R$" className="w-full bg-white border border-gray-300 rounded p-1.5 text-right text-[11px]"
                          value={item.unitPrice}
                          onChange={(e) => { const it=[...newQuote.items]; it[idx]={...it[idx], unitPrice: Math.max(0, Number(e.target.value))}; setNewQuote({...newQuote, items: it}); }} />
                      </div>
                      <div className="col-span-1 text-center">
                        <button type="button" onClick={() => setNewQuote({...newQuote, items: newQuote.items.filter((_,i)=>i!==idx)})} className="text-red-500 hover:text-red-700 cursor-pointer">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                  <datalist id="srv-catalog">
                    {services.map(s => (<option key={s.id} value={s.name} />))}
                  </datalist>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase font-mono text-gray-600 mb-1">Desconto (R$)</label>
                  <input
                    type="number"
                    min={0}
                    className="w-full bg-gray-50 border border-gray-300 rounded p-2"
                    value={newQuote.discount}
                    onChange={e=>setNewQuote({...newQuote, discount: Number(e.target.value)})}
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-mono text-gray-600 mb-1">Forma de Pagamento</label>
                  <input type="text" className="w-full bg-gray-50 border border-gray-300 rounded p-2" value={newQuote.paymentMethod} onChange={e=>setNewQuote({...newQuote, paymentMethod: e.target.value})} />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-mono text-gray-600 mb-1">Prazo de Execução</label>
                <input type="text" className="w-full bg-gray-50 border border-gray-300 rounded p-2" value={newQuote.executionTerm} onChange={e=>setNewQuote({...newQuote, executionTerm: e.target.value})} />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-mono text-gray-600 mb-1">Observações (Opcional)</label>
                <textarea rows={2} className="w-full bg-gray-50 border border-gray-300 rounded p-2" value={newQuote.notes} onChange={e=>setNewQuote({...newQuote, notes: e.target.value})} />
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-white/5">
                <LuxuryButton variant="ghost" onClick={() => setIsNewQuoteModalOpen(false)}>Cancelar</LuxuryButton>
                <LuxuryButton variant="gold">Emitir &amp; Gerar PDF</LuxuryButton>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* OVERLAY EXTRA: CORPORATE PROPOSAL PDF SIMULATION */}
      {simulationPdfQuote && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100] flex items-center justify-center p-4 overflow-y-auto">
          <div id="quote-print-area" className="bg-[#FAF9F5] border-8 border-double border-[#c5a059] text-gray-900 rounded-none max-w-2xl w-full p-6 md:p-10 font-serif space-y-8 relative shadow-2xl max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setSimulationPdfQuote(null)}
              className="absolute top-4 right-4 bg-transparent border-0 cursor-pointer p-1 no-print"
            >
              <X className="w-6 h-6 text-[#7C7873] hover:text-red-600 transition" />
            </button>

            {/* Letter Head — identidade do gestor */}
            {(() => { const co = getCompany(); return (
              <div className="flex items-center justify-between border-b border-[#E1DED9] pb-6 gap-4">
                <div className="flex items-center gap-4">
                  {co.logoDataUrl ? (
                    <img src={co.logoDataUrl} alt="Logo" className="h-16 w-16 object-contain rounded" />
                  ) : (
                    <div className="h-16 w-16 rounded flex items-center justify-center text-2xl font-serif font-bold" style={{ background: co.accent, color: '#fff' }}>
                      {co.name.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div className="text-left">
                    <span className="text-xl font-serif font-semibold text-gray-950 block leading-tight">{co.name}</span>
                    {co.document && <p className="text-[10px] font-mono text-[#7C7873] mt-0.5">{co.document}</p>}
                    <p className="text-[10px] font-mono text-[#7C7873]">{[co.phone, co.email].filter(Boolean).join(' • ')}</p>
                    {(co.address || co.city) && <p className="text-[10px] font-mono text-[#7C7873]">{[co.address, co.city].filter(Boolean).join(', ')}</p>}
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[11px] font-mono tracking-[0.2em] text-[#7C7873] block">ORÇAMENTO</span>
                  <span className="text-lg font-mono font-bold block" style={{ color: co.accent }}>{simulationPdfQuote.id}</span>
                </div>
              </div>
            ); })()}

            {/* Invoice Meta */}
            <div className="grid grid-cols-2 gap-4 text-xs font-mono text-gray-700">
              <div>
                <p className="text-[10px] uppercase font-bold text-gray-900">ORÇAMENTO PARA:</p>
                <p className="font-serif text-sm font-semibold text-[#121212] mt-1">{simulationPdfQuote.clientName}</p>
                {(simulationPdfQuote.clientPhone || simulationPdfQuote.clientEmail) && (
                  <p className="mt-0.5">Contato: {simulationPdfQuote.clientPhone || simulationPdfQuote.clientEmail}</p>
                )}
              </div>
              <div className="text-right">
                <p className="text-[10px] uppercase font-bold text-gray-900">REGISTRO DE PROPOSTA:</p>
                <p className="text-sm font-bold text-[#121212] mt-1">{simulationPdfQuote.id}</p>
                <p className="mt-0.5">Emitido: {simulationPdfQuote.createdAt}</p>
                <p className="text-amber-800 font-bold">Validade: {simulationPdfQuote.validityDate}</p>
              </div>
            </div>

            {/* Description lines items */}
            <div className="space-y-4">
              <span className="text-[10px] font-mono uppercase font-bold text-gray-900 block border-b border-[#E1DED9] pb-1">Discriminação dos Serviços Requisitados</span>
              <table className="w-full text-xs font-serif">
                <thead>
                  <tr className="border-b border-[#E1DED9] text-[#7C7873] text-[10px] uppercase font-mono text-left">
                    <th className="py-2">Serviço Solicitado</th>
                    <th className="py-2 text-center">Quantidade</th>
                    <th className="py-2 text-right">Preço Unitário</th>
                    <th className="py-2 text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2EFE9] text-gray-800">
                  {simulationPdfQuote.items.map((it, idx) => (
                    <tr key={idx}>
                      <td className="py-2.5">
                        <p className="font-semibold text-gray-950">{it.name}</p>
                        <p className="text-[10px] font-mono text-[#7C7873]">{it.category}</p>
                      </td>
                      <td className="py-2.5 text-center font-mono">{it.quantity}</td>
                      <td className="py-2.5 text-right font-mono">{it.unitPrice.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                      <td className="py-2.5 text-right font-mono font-semibold text-gray-900">{(it.quantity * it.unitPrice).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Balance total */}
            <div className="flex justify-end pt-4 border-t border-[#E1DED9]">
              <div className="w-64 space-y-1.5 font-mono text-xs text-gray-700">
                <div className="flex justify-between">
                  <span>Subtotal Geral:</span>
                  <span>{simulationPdfQuote.subtotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                </div>
                {simulationPdfQuote.discount > 0 && (
                  <div className="flex justify-between text-red-700">
                    <span>Desconto Concedido:</span>
                    <span>-{simulationPdfQuote.discount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-gray-400 pt-1.5 font-bold text-sm text-[#121212]">
                  <span>VALOR TOTAL INVESTIDO:</span>
                  <span>{simulationPdfQuote.total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                </div>
              </div>
            </div>

            {/* Terms Conditions of the enterprise */}
            <div className="space-y-2 text-[10px] text-gray-500 font-serif border-t border-[#E1DED9] pt-6 leading-relaxed">
              <p><strong>Condições do Orçamento:</strong></p>
              <p>1. Forma de pagamento: {simulationPdfQuote.paymentMethod}.</p>
              <p>2. Prazo de execução: {simulationPdfQuote.executionTerm}.</p>
              <p>3. Validade da proposta até {simulationPdfQuote.validityDate}.</p>
              {simulationPdfQuote.notes && simulationPdfQuote.notes !== 'Nenhuma observação comercial adicional.' && (
                <p>4. {simulationPdfQuote.notes}</p>
              )}
            </div>

            {/* Decorative Acceptation Field */}
            <div className="pt-8 border-t border-dashed border-[#7C7873] flex flex-col sm:flex-row gap-4 justify-between items-center">
              <div className="text-center sm:text-left font-mono text-[10px]">
                <p className="text-gray-400">Documento gerado por</p>
                <p className="text-gray-700 font-bold mt-1">{getCompany().name}</p>
              </div>
              <div className="flex flex-wrap gap-2 text-center items-center justify-center no-print">
                <button
                  onClick={() => window.print()}
                  className="bg-black hover:bg-neutral-800 text-white font-mono text-[10px] font-bold uppercase py-2 px-3.5 rounded border border-black transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> Baixar PDF / Imprimir
                </button>
                <button
                  onClick={() => {
                    const co = getCompany();
                    const cleanPhone = (simulationPdfQuote.clientPhone || '').replace(/[^0-9]/g, '');
                    const formattedPrice = simulationPdfQuote.total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

                    const textMessage = `Olá, ${simulationPdfQuote.clientName}! Segue o orçamento *${simulationPdfQuote.id}* da *${co.name}* no valor de *${formattedPrice}*.\n\nValidade: ${simulationPdfQuote.validityDate}\nPagamento: ${simulationPdfQuote.paymentMethod}\n\nQualquer dúvida estou à disposição!`;

                    const whatsAppLink = `https://api.whatsapp.com/send?phone=${cleanPhone ? '55' + cleanPhone : ''}&text=${encodeURIComponent(textMessage)}`;
                    window.open(whatsAppLink, '_blank');
                  }}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-mono text-[10px] font-bold uppercase py-2 px-3.5 rounded border border-emerald-600 transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" /> Enviar WhatsApp
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL EDIT CLIENT */}
      {isEditClientModalOpen && editingClient && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-[#0f0f0f] rounded-2xl border border-[#c5a059]/30 max-w-lg w-full p-6 md:p-8 space-y-5 shadow-2xl relative animate-fade">
            <div className="flex justify-between items-center border-b border-white/5 pb-3.5">
              <div>
                <h3 className="font-serif text-base font-light text-white tracking-wide">Editar Cadastro do Cliente</h3>
                <span className="text-[9px] uppercase font-mono tracking-wider text-stone-500 block mt-0.5">ID Identificador: {editingClient.id}</span>
              </div>
              <button onClick={() => { setIsEditClientModalOpen(false); setEditingClient(null); }}>
                <X className="w-5 h-5 text-stone-400 hover:text-white" />
              </button>
            </div>

            <form onSubmit={(e) => {
              e.preventDefault();
              onUpdateClient(editingClient);
              setIsEditClientModalOpen(false);
              setEditingClient(null);
              triggerToast('Cadastro de cliente atualizado e sincronizado no CRM!', 'success');
            }} className="space-y-4 text-xs text-left">
              <div>
                <label className="block text-[10px] uppercase font-mono tracking-wider text-[#c5a059] mb-1">Nome ou Razão Social</label>
                <input 
                  required 
                  type="text" 
                  className="w-full bg-[#141414] border border-white/10 rounded-lg p-2.5 text-white focus:outline-none focus:border-[#c5a059] font-sans" 
                  value={editingClient.name} 
                  onChange={e=>setEditingClient({...editingClient, name: e.target.value})} 
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-stone-400 mb-1">CPF ou CNPJ</label>
                  <input 
                    required 
                    type="text" 
                    className="w-full bg-[#141414] border border-white/10 rounded-lg p-2.5 text-white focus:outline-none focus:border-[#c5a059] font-mono" 
                    value={editingClient.document} 
                    onChange={e=>setEditingClient({...editingClient, document: e.target.value})} 
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-stone-400 mb-1">Telefone / WhatsApp</label>
                  <input 
                    required 
                    type="text" 
                    className="w-full bg-[#141414] border border-white/10 rounded-lg p-2.5 text-white focus:outline-none focus:border-[#c5a059] font-sans" 
                    value={editingClient.phone} 
                    onChange={e=>setEditingClient({...editingClient, phone: e.target.value, whatsapp: e.target.value.replace(/[^0-9]/g, '')})} 
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-stone-400 mb-1">E-mail de Contato</label>
                  <input 
                    required 
                    type="email" 
                    className="w-full bg-[#141414] border border-white/10 rounded-lg p-2.5 text-white focus:outline-none focus:border-[#c5a059] font-sans" 
                    value={editingClient.email} 
                    onChange={e=>setEditingClient({...editingClient, email: e.target.value})} 
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-stone-400 mb-1">Cidade / Estado</label>
                  <input 
                    required 
                    type="text" 
                    className="w-full bg-[#141414] border border-white/10 rounded-lg p-2.5 text-white focus:outline-none focus:border-[#c5a059] font-sans" 
                    value={editingClient.city || ''} 
                    onChange={e=>setEditingClient({...editingClient, city: e.target.value})} 
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-mono tracking-wider text-stone-400 mb-1">Endereço de Atendimento</label>
                <input 
                  required 
                  type="text" 
                  className="w-full bg-[#141414] border border-white/10 rounded-lg p-2.5 text-white focus:outline-none focus:border-[#c5a059] font-sans" 
                  value={editingClient.address} 
                  onChange={e=>setEditingClient({...editingClient, address: e.target.value})} 
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-[#c5a059] mb-1">Classificação do Cliente</label>
                  <select 
                    className="w-full bg-[#141414] border border-white/10 rounded-lg p-2.5 text-white focus:outline-none focus:border-[#c5a059] font-sans pb-1" 
                    value={editingClient.type} 
                    onChange={e=>setEditingClient({...editingClient, type: e.target.value as any})}
                  >
                    <option value="Premium">Particular</option>
                    <option value="Corporate">Empresa / Corporativo</option>
                    <option value="VIP">Recorrente</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-stone-400 mb-1">Status Atendimento</label>
                  <select 
                    className="w-full bg-[#141414] border border-white/10 rounded-lg p-2.5 text-white focus:outline-none focus:border-[#c5a059] font-sans" 
                    value={editingClient.status} 
                    onChange={e=>setEditingClient({...editingClient, status: e.target.value as any})}
                  >
                    <option value="Ativo">Ativo</option>
                    <option value="Inativo">Inativo</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-mono tracking-wider text-stone-400 mb-1">Notas e Requisitos Operacionais</label>
                <textarea 
                  rows={2} 
                  className="w-full bg-[#141414] border border-white/10 rounded-lg p-2.5 text-white focus:outline-none focus:border-[#c5a059] font-sans resize-none" 
                  value={editingClient.notes} 
                  onChange={e=>setEditingClient({...editingClient, notes: e.target.value})} 
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-white/5">
                <button 
                  type="button" 
                  onClick={() => { setIsEditClientModalOpen(false); setEditingClient(null); }}
                  className="px-4 py-2 text-stone-400 hover:text-white font-mono uppercase tracking-wider text-[10px] cursor-pointer"
                >
                  Cancelar
                </button>
                <LuxuryButton variant="gold">Salvar Alterações</LuxuryButton>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL EDIT QUOTE */}
      {isEditQuoteModalOpen && editingQuote && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-[#0f0f0f] rounded-2xl border border-[#c5a059]/30 max-w-lg w-full p-6 md:p-8 space-y-5 shadow-2xl relative animate-fade max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-white/5 pb-3.5">
              <div>
                <h3 className="font-serif text-base font-light text-white tracking-wide">Editar Proposta Comercial</h3>
                <span className="text-[9px] uppercase font-mono text-stone-500 block">Proposta ID: {editingQuote.id}</span>
              </div>
              <button onClick={() => { setIsEditQuoteModalOpen(false); setEditingQuote(null); }}>
                <X className="w-5 h-5 text-stone-400 hover:text-white" />
              </button>
            </div>

            <form onSubmit={(e) => {
              e.preventDefault();
              
              // Recalculate totals
              const subtotal = editingQuote.items.reduce((s, item) => s + (item.quantity * item.unitPrice), 0);
              const total = Math.max(0, subtotal - editingQuote.discount);
              
              onUpdateQuote({
                ...editingQuote,
                subtotal,
                total
              });
              
              setIsEditQuoteModalOpen(false);
              setEditingQuote(null);
              triggerToast('Proposta comercial atualizada com sucesso!', 'success');
            }} className="space-y-4 text-xs text-left">
              <div>
                <label className="block text-[10px] uppercase font-mono tracking-wider text-stone-400 mb-1">Prazo de Execução das Atividades</label>
                <input 
                  required 
                  type="text" 
                  className="w-full bg-[#141414] border border-white/10 rounded-lg p-2.5 text-white focus:outline-none focus:border-[#c5a059]" 
                  value={editingQuote.executionTerm} 
                  onChange={e=>setEditingQuote({...editingQuote, executionTerm: e.target.value})} 
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-mono tracking-wider text-[#c5a059] mb-1">Forma de Pagamento Proposta</label>
                <input 
                  required 
                  type="text" 
                  className="w-full bg-[#141414] border border-white/10 rounded-lg p-2.5 text-white focus:outline-none focus:border-[#c5a059]" 
                  value={editingQuote.paymentMethod} 
                  onChange={e=>setEditingQuote({...editingQuote, paymentMethod: e.target.value})} 
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-stone-400 mb-1">Desconto Concedido (R$)</label>
                  <input 
                    type="number" 
                    min={0}
                    className="w-full bg-[#141414] border border-white/10 rounded-lg p-2.5 text-white focus:outline-none focus:border-[#c5a059] font-mono" 
                    value={editingQuote.discount} 
                    onChange={e=>setEditingQuote({...editingQuote, discount: Number(e.target.value)})} 
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-stone-400 mb-1">Estado da Proposta</label>
                  <select 
                    className="w-full bg-[#141414] border border-white/10 rounded-lg p-2.5 text-white focus:outline-none focus:border-[#c5a059]" 
                    value={editingQuote.status} 
                    onChange={e=>setEditingQuote({...editingQuote, status: e.target.value as any})}
                  >
                    <option value="Rascunho">Rascunho</option>
                    <option value="Enviado">Enviado</option>
                    <option value="Visualizado">Visualizado</option>
                    <option value="Em negociação">Em negociação</option>
                    <option value="Aprovado">Aprovado</option>
                    <option value="Recusado">Recusado</option>
                    <option value="Cancelado">Cancelado</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-mono tracking-wider text-stone-400 mb-1">Configurar Preço dos Itens Propostos</label>
                <div className="space-y-2 max-h-40 overflow-y-auto bg-black/40 p-3 rounded-lg border border-white/5">
                  {editingQuote.items.map((item, idx) => (
                    <div key={idx} className="flex gap-2 items-center bg-[#1c1c1c] p-2 rounded border border-white/5">
                      <span className="text-[10px] font-mono text-[#c5a059] flex-1 truncate">{item.name}</span>
                      <input 
                        type="number" 
                        placeholder="Qtd"
                        className="w-12 bg-black text-white p-1 text-xs text-center border border-white/15 rounded"
                        value={item.quantity} 
                        onChange={e => {
                          const val = Math.max(1, Number(e.target.value));
                          const copy = [...editingQuote.items];
                          copy[idx].quantity = val;
                          setEditingQuote({...editingQuote, items: copy});
                        }}
                      />
                      <input 
                        type="number" 
                        placeholder="Preço R$"
                        className="w-20 bg-black text-white p-1 text-xs text-center border border-white/15 rounded font-mono"
                        value={item.unitPrice} 
                        onChange={e => {
                          const val = Math.max(0, Number(e.target.value));
                          const copy = [...editingQuote.items];
                          copy[idx].unitPrice = val;
                          setEditingQuote({...editingQuote, items: copy});
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-mono tracking-wider text-stone-400 mb-1">Observações Privadas ou Condições de Rodapé</label>
                <textarea 
                  rows={2} 
                  className="w-full bg-[#141414] border border-white/10 rounded-lg p-2.5 text-white focus:outline-none focus:border-[#c5a059] font-sans resize-none" 
                  value={editingQuote.notes} 
                  onChange={e=>setEditingQuote({...editingQuote, notes: e.target.value})} 
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-white/5">
                <button 
                  type="button" 
                  onClick={() => { setIsEditQuoteModalOpen(false); setEditingQuote(null); }}
                  className="px-4 py-2 text-stone-400 hover:text-white font-mono uppercase tracking-wider text-[10px]"
                >
                  Cancelar
                </button>
                <LuxuryButton variant="gold">Salvar Proposta</LuxuryButton>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL EDIT OS (REESCREVER / EDITAR AGENDA COM ENDEREÇO E IMAGENS) */}
      {isEditOSModalOpen && editingOS && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-[#0f0f0f] rounded-2xl border border-[#c5a059]/30 max-w-lg w-full p-6 md:p-8 space-y-5 shadow-2xl relative animate-fade max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-white/5 pb-3.5">
              <div>
                <h3 className="font-serif text-base font-light text-white tracking-wide">Reescrever / Editar Agenda Técnica</h3>
                <span className="text-[9px] uppercase font-mono text-stone-500 block">Ordem de Serviço: {editingOS.id}</span>
              </div>
              <button onClick={() => { setIsEditOSModalOpen(false); setEditingOS(null); }}>
                <X className="w-5 h-5 text-stone-400 hover:text-white" />
              </button>
            </div>

            <form onSubmit={(e) => {
              e.preventDefault();
              onUpdateServiceOrder(editingOS);
              setIsEditOSModalOpen(false);
              setEditingOS(null);
              triggerToast('Agenda reescrita com sucesso e repassada ao campo!', 'success');
            }} className="space-y-4 text-xs text-left">
              <div>
                <label className="block text-[10px] uppercase font-mono tracking-wider text-[#c5a059] mb-1">Título do Serviço Programado</label>
                <input 
                  required 
                  type="text" 
                  className="w-full bg-[#141414] border border-white/10 rounded-lg p-2.5 text-white focus:outline-none focus:border-[#c5a059]" 
                  value={editingOS.serviceName} 
                  onChange={e=>setEditingOS({...editingOS, serviceName: e.target.value})} 
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-stone-400 mb-1">Data Agendada</label>
                  <input 
                    required 
                    type="date" 
                    className="w-full bg-[#141414] border border-white/10 rounded-lg p-2.5 text-white focus:outline-none focus:border-[#c5a059] font-mono" 
                    value={editingOS.dateScheduled} 
                    onChange={e=>setEditingOS({...editingOS, dateScheduled: e.target.value})} 
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-stone-400 mb-1">Janela de Horário</label>
                  <input 
                    required 
                    type="text" 
                    placeholder="Ex: 09:00 às 12:00"
                    className="w-full bg-[#141414] border border-white/10 rounded-lg p-2.5 text-white focus:outline-none focus:border-[#c5a059] font-mono" 
                    value={editingOS.timeRange} 
                    onChange={e=>setEditingOS({...editingOS, timeRange: e.target.value})} 
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-mono tracking-wider text-[#c5a059] mb-1">Endereço Exato de Execução</label>
                <input 
                  required 
                  type="text" 
                  className="w-full bg-[#141414] border border-white/10 rounded-lg p-2.5 text-white focus:outline-none focus:border-[#c5a059]" 
                  value={editingOS.location} 
                  onChange={e=>setEditingOS({...editingOS, location: e.target.value})} 
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-stone-400 mb-1">Equipe Alocada</label>
                  <input 
                    required 
                    type="text" 
                    className="w-full bg-[#141414] border border-white/10 rounded-lg p-2.5 text-white focus:outline-none focus:border-[#c5a059]" 
                    value={editingOS.teamName} 
                    onChange={e=>setEditingOS({...editingOS, teamName: e.target.value})} 
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-stone-400 mb-1">Status Operacional</label>
                  <select 
                    className="w-full bg-[#141414] border border-white/10 rounded-lg p-2.5 text-white focus:outline-none focus:border-[#c5a059]" 
                    value={editingOS.status} 
                    onChange={e=>setEditingOS({...editingOS, status: e.target.value as any})}
                  >
                    <option value="Aguardando início">Aguardando início</option>
                    <option value="Em produção">Em produção</option>
                    <option value="Em deslocamento">Em deslocamento</option>
                    <option value="Em execução">Em execução</option>
                    <option value="Em revisão">Em revisão</option>
                    <option value="Aguardando cliente">Aguardando cliente</option>
                    <option value="Finalizado">Finalizado</option>
                  </select>
                </div>
              </div>

              {/* IMAGES IN THE AGENDA FEATURE (Adicionar Imagem à Agenda) */}
              <div>
                <label className="block text-[10px] uppercase font-mono tracking-wider text-[#c5a059] mb-1 flex justify-between">
                  <span>Fotos de Execução & Evidência (Agenda)</span>
                  <span className="text-[8px] text-stone-500 italic">Mapeamento visual do progresso</span>
                </label>
                <div className="space-y-2 bg-black/40 p-3 rounded-lg border border-white/5">
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      placeholder="Colar URL da imagem (Ex: https://images.unsplash.com/...)"
                      className="flex-1 bg-black text-white p-2 text-xs border border-white/10 rounded focus:outline-none"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          const target = e.target as HTMLInputElement;
                          if (target.value.trim()) {
                            const newPhotos = [...editingOS.photosBefore, target.value.trim()];
                            setEditingOS({...editingOS, photosBefore: newPhotos});
                            target.value = '';
                          }
                        }
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        // Presets of beautiful luxury/high fidelity architectural imagery
                        const imgPresets = [
                          'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=400&q=80',
                          'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=400&q=80',
                          'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=400&q=80',
                          'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=400&q=80'
                        ];
                        const randomImg = imgPresets[Math.floor(Math.random() * imgPresets.length)];
                        const newPhotos = [...editingOS.photosBefore, randomImg];
                        setEditingOS({...editingOS, photosBefore: newPhotos});
                        triggerToast('Imagem técnica simulada anexada à agenda.', 'success');
                      }}
                      className="bg-stone-800 hover:bg-[#c5a059] text-white hover:text-black font-semibold px-3 rounded text-[10px] transition font-mono uppercase cursor-pointer"
                    >
                      Anexar Foto 📷
                    </button>
                  </div>
                  
                  {/* Image thumbnails display */}
                  {editingOS.photosBefore.length > 0 && (
                    <div className="grid grid-cols-4 gap-2 pt-2 border-t border-white/5">
                      {editingOS.photosBefore.map((img, idx) => (
                        <div key={idx} className="relative group aspect-square rounded overflow-hidden border border-white/10 bg-black">
                          <img src={img} alt={`Evidencia agenda ${idx}`} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => {
                              const filtered = editingOS.photosBefore.filter((_, i) => i !== idx);
                              setEditingOS({...editingOS, photosBefore: filtered});
                            }}
                            className="absolute inset-0 bg-red-600/80 text-white font-bold flex items-center justify-center opacity-0 group-hover:opacity-100 transition text-[9px]"
                          >
                            Excluir
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-mono tracking-wider text-stone-400 mb-1">Anotações e Feedbacks de Campo</label>
                <textarea 
                  rows={2} 
                  className="w-full bg-[#141414] border border-white/10 rounded-lg p-2.5 text-white focus:outline-none focus:border-[#c5a059] font-sans resize-none" 
                  value={editingOS.technicalNotes} 
                  onChange={e=>setEditingOS({...editingOS, technicalNotes: e.target.value})} 
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-white/5">
                <button 
                  type="button" 
                  onClick={() => { setIsEditOSModalOpen(false); setEditingOS(null); }}
                  className="px-4 py-2 text-stone-400 hover:text-white font-mono uppercase tracking-wider text-[10px]"
                >
                  Cancelar
                </button>
                <LuxuryButton variant="gold">Gravar Agenda</LuxuryButton>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL NEW AGENDA APPOINTMENT DIRECTLY FROM CALENDAR VIEW */}
      {isNewOSCalendarModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-[#0f0f0f] rounded-2xl border border-[#c5a059]/30 max-w-lg w-full p-6 md:p-8 space-y-5 shadow-2xl relative animate-fade max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-white/5 pb-3.5">
              <div>
                <h3 className="font-serif text-base font-light text-white tracking-wide animate-pulse">Agendar Novo Atendimento Técnico</h3>
                <span className="text-[9px] uppercase font-mono tracking-wider text-stone-500 block mt-0.5">Presetado para o dia selecionado: {selectedCalendarDate}</span>
              </div>
              <button onClick={() => setIsNewOSCalendarModalOpen(false)}>
                <X className="w-5 h-5 text-stone-400 hover:text-white" />
              </button>
            </div>

            <form onSubmit={(e) => {
              e.preventDefault();
              if (!newOSCalendar.clientId || !newOSCalendar.serviceId) {
                triggerToast('Selecione um cliente e um serviço do catálogo!', 'error');
                return;
              }
              const selectedCli = clients.find(c => c.id === newOSCalendar.clientId)!;
              const selectedSrv = services.find(s => s.id === newOSCalendar.serviceId)!;

              const arrayChkItems: ServiceOrderChecklistItem[] = newOSCalendar.checklistText
                .split('\n')
                .filter(label => label.trim() !== '')
                .map(label => ({ label: label.trim(), checked: false }));

              const customOS: ServiceOrder = {
                id: `os-${Date.now()}`,
                quoteId: 'Agenda Direta',
                clientId: selectedCli.id,
                clientName: selectedCli.name,
                clientAddress: selectedCli.address,
                serviceId: selectedSrv.id,
                serviceName: selectedSrv.name,
                responsibleStaff: loggedStaff.name || 'Atendimento',
                teamName: 'Equipe Especialista',
                dateScheduled: selectedCalendarDate,
                timeRange: newOSCalendar.timeRange,
                estimatedDuration: selectedSrv.standardDuration || '4h',
                location: newOSCalendar.location.trim() || selectedCli.address || 'São Paulo, SP',
                checklist: arrayChkItems.length > 0 ? arrayChkItems : selectedSrv.checklistPreset.map(chk => ({ label: chk, checked: false })),
                photosBefore: [],
                photosAfter: [],
                technicalNotes: newOSCalendar.technicalNotes,
                status: 'Aguardando início',
                updatedAt: new Date().toISOString()
              };

              // Finance auto creation for great visual flow
              const randomAmount = selectedSrv.basePrice;
              const autoFin: FinanceRecord = {
                id: `fin-auto-${Date.now()}`,
                quoteId: customOS.id,
                clientId: selectedCli.id,
                clientName: selectedCli.name,
                amount: randomAmount,
                dueDate: selectedCalendarDate,
                paymentMethod: 'PIX',
                status: 'Aguardando pagamento',
                type: 'receber',
                category: 'Instalação / Configuração',
                description: `Recebimento Ref. OS de ${selectedSrv.name}`,
                centerOfCost: 'Geral'
              };

              onAddServiceOrder(customOS);
              onAddFinanceRecord(autoFin);
              setIsNewOSCalendarModalOpen(false);
              triggerToast('Agendamento Inteligente inserido e faturamento projetado!', 'success');
            }} className="space-y-4 text-xs text-left">
              <div>
                <label className="block text-[10px] uppercase font-mono tracking-wider text-[#c5a059] mb-1">Selecione o Cliente</label>
                <select 
                  required
                  className="w-full bg-[#141414] border border-white/10 rounded-lg p-2.5 text-white focus:outline-none focus:border-[#c5a059]"
                  value={newOSCalendar.clientId}
                  onChange={e=>setNewOSCalendar({...newOSCalendar, clientId: e.target.value, location: clients.find(c=>c.id===e.target.value)?.address || ''})}
                >
                  <option value="">-- Escolher Cliente --</option>
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-mono tracking-wider text-[#c5a059] mb-1">Selecione o Serviço do Catálogo</label>
                <select 
                  required
                  className="w-full bg-[#141414] border border-white/10 rounded-lg p-2.5 text-white focus:outline-none focus:border-[#c5a059]"
                  value={newOSCalendar.serviceId}
                  onChange={e=>{
                    const srvId = e.target.value;
                    const match = services.find(s=>s.id===srvId);
                    setNewOSCalendar({
                      ...newOSCalendar, 
                      serviceId: srvId, 
                      checklistText: match ? match.checklistPreset.join('\n') : newOSCalendar.checklistText
                    });
                  }}
                >
                  <option value="">-- Escolher Serviço --</option>
                  {services.map(s => (
                    <option key={s.id} value={s.id}>{s.name} - Preço base: {s.basePrice.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-stone-400 mb-1">Janela de Horário Programada</label>
                  <input 
                    required 
                    type="text" 
                    className="w-full bg-[#141414] border border-white/10 rounded-lg p-2.5 text-white focus:outline-none focus:border-[#c5a059] font-mono" 
                    value={newOSCalendar.timeRange} 
                    onChange={e=>setNewOSCalendar({...newOSCalendar, timeRange: e.target.value})} 
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-mono tracking-wider text-stone-400 mb-1">Data Pré-definida</label>
                  <input 
                    required 
                    type="date" 
                    className="w-full bg-[#141414] border border-white/10 rounded-lg p-2.5 text-stone-400 font-mono focus:outline-none" 
                    disabled
                    value={selectedCalendarDate} 
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-mono tracking-wider text-stone-400 mb-1">Endereço de Execução Técnico</label>
                <input 
                  required 
                  type="text" 
                  placeholder="Selecione o endereço exacto ou herda do cadastro do cliente"
                  className="w-full bg-[#141414] border border-white/10 rounded-lg p-2.5 text-white focus:outline-none focus:border-[#c5a059]" 
                  value={newOSCalendar.location} 
                  onChange={e=>setNewOSCalendar({...newOSCalendar, location: e.target.value})} 
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-mono tracking-wider text-[#c5a059] mb-1">Lista de Verificação (Checklist) Customizada</label>
                <textarea 
                  rows={3} 
                  placeholder="Insira um item por linha para o checklist técnico..."
                  className="w-full bg-[#141414] border border-white/10 rounded-lg p-2.5 text-white focus:outline-none focus:border-[#c5a059] font-mono resize-none leading-relaxed" 
                  value={newOSCalendar.checklistText} 
                  onChange={e=>setNewOSCalendar({...newOSCalendar, checklistText: e.target.value})} 
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-mono tracking-wider text-stone-400 mb-1">Notas Técnicas Iniciais</label>
                <textarea 
                  rows={2} 
                  className="w-full bg-[#141414] border border-white/10 rounded-lg p-2.5 text-white focus:outline-none focus:border-[#c5a059] font-sans resize-none" 
                  value={newOSCalendar.technicalNotes} 
                  onChange={e=>setNewOSCalendar({...newOSCalendar, technicalNotes: e.target.value})} 
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-white/5">
                <button 
                  type="button" 
                  onClick={() => setIsNewOSCalendarModalOpen(false)}
                  className="px-4 py-2 text-stone-400 hover:text-white font-mono uppercase tracking-wider text-[10px]"
                >
                  Cancelar
                </button>
                <LuxuryButton variant="gold">Consolidar Agenda</LuxuryButton>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Assistente IA global (Cortex) */}
      <AIAssistant
        company={getCompany().name || 'CA.RO TECH'}
        getContext={getAssistantContext}
        onAction={handleAssistantAction}
      />
    </div>
  );
}
