/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Client, Service, Quote, ServiceOrder, ChatMessage, FinanceRecord } from '../types';
import { Card, LuxuryButton, PremiumBadge, LuxuryLogo } from './Aesthetics';
import { 
  Home, Send, MessageSquare, ClipboardList, CreditCard, User, LogOut, CheckCircle2, 
  MapPin, Clock, Calendar, Sparkles, Upload, FileText, ChevronRight, Check, CheckSquare, Plus, AlertCircle, X
} from 'lucide-react';

interface ClientPortalProps {
  clients: Client[];
  services: Service[];
  quotes: Quote[];
  serviceOrders: ServiceOrder[];
  finances: FinanceRecord[];
  chatMessages: ChatMessage[];
  onAddQuote: (quote: Quote) => void;
  onUpdateQuoteStatus: (quoteId: string, status: Quote['status']) => void;
  onAddServiceOrder: (so: ServiceOrder) => void;
  onAddFinanceRecord: (record: FinanceRecord) => void;
  onAddChatMessage: (msg: ChatMessage) => void;
  onChangeProfile: (profile: 'admin' | 'employee' | 'client' | 'blueprint') => void;
  onLogout?: () => void;
}

export default function ClientPortal({
  clients,
  services,
  quotes,
  serviceOrders,
  finances,
  chatMessages,
  onAddQuote,
  onUpdateQuoteStatus,
  onAddServiceOrder,
  onAddFinanceRecord,
  onAddChatMessage,
  onChangeProfile,
  onLogout
}: ClientPortalProps) {
  // Pre-log the primary Premium client "Marina Camargo"
  const currentClient = clients[0] || {
    id: 'cli-1',
    name: 'Condomínio Quinta da Baroneza (Lote 42)',
    email: 'marina.orleans@baroneza.corp',
    address: 'Rod. Alkindar Monteiro Junqueira, Km 33.5',
    city: 'Bragança Paulista - SP',
    type: 'VIP'
  };

  const [activeSubTab, setActiveSubTab] = useState<'inicio' | 'solicitar' | 'propostas' | 'chat' | 'pagamentos'>('inicio');
  const [selectedClientDate, setSelectedClientDate] = useState('2026-06-09');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);

  const triggerToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 5000);
  };

  // Request new service form
  const [selectedServiceId, setSelectedServiceId] = useState('');
  const [extraDescription, setExtraDescription] = useState('');
  const [preferredDate, setPreferredDate] = useState('2026-06-15');
  const [pastedImageUrl, setPastedImageUrl] = useState('');
  const [isRequestSent, setIsRequestSent] = useState(false);

  // Chat input
  const [chatInput, setChatInput] = useState('');
  const [chatMessagesList, setChatMessagesList] = useState<ChatMessage[]>([]);

  // Filter client data out
  const clientQuotes = quotes.filter(q => q.clientId === currentClient.id);
  const clientOS = serviceOrders.filter(o => o.clientId === currentClient.id);
  const clientInvoices = finances.filter(f => f.clientId === currentClient.id);

  // Sync Chat list internally
  useEffect(() => {
    const filt = chatMessages.filter(m => m.clientId === currentClient.id);
    setChatMessagesList(filt);
  }, [chatMessages, currentClient]);

  // Handle client-side quote approval
  const handleApproveQuoteInPortal = (quote: Quote) => {
    // 1. Create matching O.S.
    quote.items.forEach((item, idx) => {
      const matchSrv = services.find(s => s.id === item.serviceId);
      const newOS: ServiceOrder = {
        id: `OS-2026-${2000 + serviceOrders.length + idx + 1}`,
        quoteId: quote.id,
        clientId: currentClient.id,
        clientName: currentClient.name,
        clientAddress: currentClient.address,
        serviceId: item.serviceId,
        serviceName: item.name,
        responsibleStaff: 'Carlos Eduardo',
        teamName: matchSrv?.responsibleTeam || 'Equipe Alpha Solar (NR-10/NR-35)',
        dateScheduled: '2026-06-09',
        timeRange: '08:00 às 12:00',
        estimatedDuration: matchSrv?.standardDuration || '4h',
        location: currentClient.address,
        checklist: matchSrv?.checklistPreset.map(chk => ({ label: chk, checked: false })) || [],
        photosBefore: [],
        photosAfter: [],
        technicalNotes: 'Orçamento aprovado diretamente pelo Portal Consumidor. Agendado para próxima janela operacional.',
        status: 'Aguardando início',
        updatedAt: new Date().toISOString()
      };
      onAddServiceOrder(newOS);
    });

    // 2. Change Quote Status
    onUpdateQuoteStatus(quote.id, 'Convertido em OS');

    // 3. Emit Invoice
    const newInvoice: FinanceRecord = {
      id: `FIN-2026-${300 + finances.length + 1}`,
      description: `Fatura decorrente do Orçamento ${quote.id}`,
      type: 'receber',
      category: quote.items[0]?.category || 'Serviços Faturados',
      amount: quote.total,
      dueDate: '2026-06-21',
      status: 'Aguardando pagamento',
      clientId: currentClient.id,
      clientName: currentClient.name,
      quoteId: quote.id,
      centerOfCost: 'Centro de Receita Bruta Residencial'
    };
    onAddFinanceRecord(newInvoice);

    // 4. Send system confirmation chat
    const systemMsg: ChatMessage = {
      id: `sys-msg-${Date.now()}`,
      clientId: currentClient.id,
      sender: 'staff',
      senderName: 'Atendimento CA.RO TECH',
      message: `Recebemos sua aprovação digital para a Proposta Comercial ${quote.id}! Suas Ordens de Serviço técnico já foram cadastradas no cronograma operacional de logística para execução imediata em 09/06.`,
      timestamp: new Date().toISOString()
    };
    onAddChatMessage(systemMsg);

    triggerToast(`Parabéns! Você aprovou a proposta ${quote.id}. Sua O.S. foi gerada com sucesso e a equipe técnica já foi informada.`, 'success');
  };

  // Submit custom service request
  const handleSubmitServiceRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedServiceId) {
      triggerToast('Por favor, selecione uma categoria de serviço técnico.', 'error');
      return;
    }

    const srv = services.find(s => s.id === selectedServiceId)!;

    // Send a message on the chat to represent input
    const clientMessage: ChatMessage = {
      id: `request-msg-cli-${Date.now()}`,
      clientId: currentClient.id,
      sender: 'client',
      senderName: currentClient.name,
      message: `🛠️ [NOVA SOLICITAÇÃO REGISTRADA]: Quero solicitar "${srv.name}" para o dia ${preferredDate}. Descrição do problema: ${extraDescription}`,
      timestamp: new Date().toISOString(),
      attachment: pastedImageUrl ? {
        type: 'image',
        url: pastedImageUrl,
        name: 'Imagem_Problema.png'
      } : undefined
    };
    onAddChatMessage(clientMessage);

    // Simulated automated assistant answer following standard procedures
    setIsRequestSent(true);
    setTimeout(() => {
      const assistantMessage: ChatMessage = {
        id: `request-msg-srv-${Date.now()}`,
        clientId: currentClient.id,
        sender: 'staff',
        senderName: 'Carlos Eduardo',
        message: `Olá Marina! Recebido seu pedido eletrônico de "${srv.name}". Já estou montando a proposta sob medida analisando as imagens anexadas. Em minutos ela estará disponível na sua aba "Orçamentos". Qualquer dúvida, me diga aqui!`,
        timestamp: new Date().toISOString()
      };
      onAddChatMessage(assistantMessage);
    }, 2000);

    triggerToast('Solicitação técnica enviada com sucesso! O gerente executivo foi notificado e responderá no chat.', 'success');
    setActiveSubTab('chat');
    setSelectedServiceId('');
    setExtraDescription('');
    setPastedImageUrl('');
    setIsRequestSent(false);
  };

  // Chat sending
  const handleSendChatMessage = () => {
    if (!chatInput.trim()) return;

    const userMsg: ChatMessage = {
      id: `chat-msg-cli-${Date.now()}`,
      clientId: currentClient.id,
      sender: 'client',
      senderName: 'Marina Camargo',
      message: chatInput,
      timestamp: new Date().toISOString()
    };
    onAddChatMessage(userMsg);
    setChatInput('');

    // Trigger funny, elegant luxurious answering simulation
    setTimeout(() => {
      let automatedPrompt = "Compreendemos perfeitamente seu ponto, Marina. Nosso técnico supervisor na Baroneza já foi avisado e estamos garantindo o cumprimento exato do seu cronograma de agendamentos. Agradecemos a confiança.";
      if (chatInput.toLowerCase().includes('solicitar') || chatInput.toLowerCase().includes('ajuda')) {
        automatedPrompt = "Ficarei feliz em ajudar. Você pode ir na aba 'Solicitar Serviço' no topo para registrar o chamado, ou me passar os detalhes por aqui para que eu agende sua visita!";
      } else if (chatInput.toLowerCase().includes('pagar') || chatInput.toLowerCase().includes('faturamento') || chatInput.toLowerCase().includes('financeiro')) {
        automatedPrompt = "Sem problemas! Sua fatura está disponível na aba 'Invoices'. Você pode pagar de forma rápida copiando o código de PIX de alta procedência bancária.";
      }

      const botMsg: ChatMessage = {
        id: `chat-msg-bot-${Date.now()}`,
        clientId: currentClient.id,
        sender: 'staff',
        senderName: 'Carlos Eduardo',
        message: automatedPrompt,
        timestamp: new Date().toISOString()
      };
      onAddChatMessage(botMsg);
    }, 2500);
  };

  return (
    <div className="min-h-screen bg-[#070707] text-white flex flex-col font-sans select-none" id="portal-cliente-container">
      
      {/* Premium Floating Toast Notification */}
      {toast && (
        <div className="fixed top-6 right-6 z-[99999] animate-fade max-w-sm bg-[#121212] border border-[#c5a059]/40 text-white rounded-xl shadow-2xl p-4 flex items-start space-x-3 backdrop-blur-md">
          <div className="p-1 rounded bg-[#c5a059]/10 text-[#c5a059] mt-0.5">
            <Check className="w-4 h-4" />
          </div>
          <div className="flex-1">
            <p className="font-mono text-[9px] uppercase font-bold tracking-wider text-[#c5a059]">PORTAL CLIENTE VIP</p>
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

      {/* LUXURIOUS MINIMAL NAVBAR */}
      <header className="bg-[#0c0c0c] border-b border-white/5 h-18 px-8 flex items-center justify-between shadow-sm sticky top-0 z-40">
        <div className="flex items-center space-x-3">
          <LuxuryLogo className="scale-95" />
          <div className="h-6 w-px bg-white/5" />
          <span className="text-[10px] font-mono tracking-wider text-[#c5a059] uppercase bg-white/5 p-1 border border-white/5 rounded">
            PORTAL CONCIERGE DO CLIENTE VIP
          </span>
        </div>

        <nav className="hidden lg:flex items-center space-x-1 font-mono text-[11px] uppercase tracking-wider font-semibold">
          {[
            { id: 'inicio', label: 'Agenda Completa', icon: Calendar },
            { id: 'solicitar', label: 'Solicitar Atendimento', icon: Plus },
            { id: 'propostas', label: 'Orçamentos', icon: FileText },
            { id: 'chat', label: 'Suporte Real-Time', icon: MessageSquare },
            { id: 'pagamentos', label: 'Minhas Faturas', icon: CreditCard },
          ].map(sb => {
            const Icon = sb.icon;
            const isSel = activeSubTab === sb.id;
            return (
              <button
                key={sb.id}
                onClick={() => setActiveSubTab(sb.id as any)}
                className={`flex items-center px-4 py-2 rounded-full cursor-pointer transition ${
                  isSel ? 'bg-[#c5a059] text-black font-extrabold ring-1 ring-black/10' : 'text-stone-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-3.5 h-3.5 mr-2" />
                <span>{sb.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="flex items-center space-x-4">
          <div className="text-right hidden sm:block">
            <p className="text-[10px] font-mono font-bold text-white">{currentClient.name}</p>
            <p className="text-[10px] text-stone-500 font-mono">Conta Private VIP</p>
          </div>
          <button 
            onClick={() => { if (onLogout) onLogout(); else onChangeProfile('admin'); }}
            className="flex items-center space-x-1.5 text-xs text-stone-400 hover:text-white font-semibold uppercase font-mono tracking-wider cursor-pointer"
          >
            <LogOut className="w-4 h-4 text-[#c5a059]" /> <span>Sair</span>
          </button>
        </div>
      </header>

      {/* MOBILE HEADER ACCORDION SIMULATION */}
      <div className="lg:hidden bg-[#0c0c0c] border-b border-white/5 p-2 flex justify-around overflow-x-auto text-[10px] font-mono font-semibold uppercase tracking-wider sticky top-18 z-40">
        {[
          { id: 'inicio', label: 'Agenda' },
          { id: 'solicitar', label: 'Pedir' },
          { id: 'propostas', label: 'Orçamentos' },
          { id: 'chat', label: 'Chat' },
          { id: 'pagamentos', label: 'Pagar' }
        ].map(item => (
          <button 
            key={item.id} 
            className={`p-2 rounded cursor-pointer ${activeSubTab === item.id ? 'bg-[#c5a059] text-black font-extrabold' : 'text-stone-400'}`}
            onClick={() => setActiveSubTab(item.id as any)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* CONTENT AREA CONTAINER */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-8 overflow-y-auto">
        
        {/* TAB 1: BEGIN CLIENT HOME */}
        {activeSubTab === 'inicio' && (
          <div className="space-y-8 animate-fade" id="client-home-tab">
            
            {/* Elegant upper greeting */}
            <div className="bg-[#1C1C1C] text-[#FBFBFA] rounded-2xl p-10 relative overflow-hidden border border-[#2D2D2D] shadow">
              <div className="absolute top-0 right-0 p-12 opacity-10">
                <Sparkles className="w-48 h-48" />
              </div>
              <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#D4AF37] font-semibold">SEJA BEM-VINDA À RESIDÊNCIA DIGITAL</span>
              <h2 className="font-serif text-3xl font-light mt-1 mb-3">CA.RO TECH - Concierge Premium</h2>
              <p className="text-xs text-[#E1DED9] max-w-xl leading-relaxed">
                Gerencie com facilidade as manutenções especializadas e os orçamentos de suas residências e estates de alto padrão. Nossos técnicos estão de prontidão para garantir o bom funcionamento de suas instalações.
              </p>
              
              <div className="mt-6 flex space-x-4">
                <LuxuryButton variant="gold" onClick={() => setActiveSubTab('solicitar')}>
                  Solicitar Nova Manutenção
                </LuxuryButton>
                <LuxuryButton variant="outline" className="border-[#FAF9F5]/30 text-[#FBFBFA] hover:bg-[#FAF9F5]/10 hover:text-white" onClick={() => setActiveSubTab('chat')}>
                  Falar com o Concierge
                </LuxuryButton>
              </div>
            </div>

            {/* Main view rows */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Active Technical Schedule Card */}
              <div className="lg:col-span-8 space-y-6">
                <h3 className="font-serif text-lg font-medium text-[#121212] tracking-wide relative pb-2 border-b border-stone-200">
                  Meus Agendamentos Confirmados
                </h3>
                
                {clientOS.filter(so => so.status !== 'Finalizado' && so.status !== 'Entregue').length === 0 ? (
                  <p className="text-xs text-[#7C7873] font-mono italic">Não existem visitas técnicas programadas no momento. Solicite uma visita preenchendo o formulário.</p>
                ) : (
                  <div className="space-y-4">
                    {clientOS.filter(so => so.status !== 'Finalizado' && so.status !== 'Entregue').map(os => (
                      <Card key={os.id}>
                        <div className="flex justify-between items-start flex-wrap gap-2">
                          <div className="space-y-1">
                            <div className="flex items-center space-x-2">
                              <span className="font-mono text-xs font-semibold text-gray-900">{os.id}</span>
                              <PremiumBadge label={os.status} type={os.status === 'Aguardando início' ? 'warning' : 'info'} />
                            </div>
                            <h4 className="text-xs font-bold text-[#121212]">{os.serviceName}</h4>
                            <p className="text-[11px] text-[#7C7873] flex items-center"><MapPin className="w-3.5 h-3.5 mr-1" /> {os.location}</p>
                          </div>
                          
                          <div className="text-right">
                            <span className="text-[9px] font-mono block text-[#7C7873]">JANELA DE VISITA</span>
                            <span className="text-xs font-mono font-bold text-gray-900 bg-stone-100 px-2.5 py-1 rounded">
                              {os.dateScheduled} • {os.timeRange}
                            </span>
                          </div>
                        </div>

                        {/* Checklist indicator */}
                        <div className="mt-4 pt-4 border-t border-stone-100 flex items-center justify-between text-xs font-mono text-gray-700">
                          <span>Equipe Encarregada: <strong>{os.teamName}</strong></span>
                          <span>{os.checklist.filter(i=>i.checked).length} de {os.checklist.length} tarefas de qualidade concluídas</span>
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </div>

              {/* CRM / Invoices Panel alerts */}
              <div className="lg:col-span-4 space-y-6">
                <h3 className="font-serif text-lg font-medium text-[#121212] tracking-wide relative pb-2 border-b border-stone-200">
                  Orçamentos Pendentes
                </h3>

                {clientQuotes.filter(q => q.status === 'Enviado').length === 0 ? (
                  <div className="bg-[#FAF9F5] border border-dashed border-[#E9E6E0] p-6 rounded-xl text-center text-xs text-[#7C7873] font-mono">
                    Todos os orçamentos lidos e aprovados!
                  </div>
                ) : (
                  <div className="space-y-3">
                    {clientQuotes.filter(q => q.status === 'Enviado').map((quote) => (
                      <div key={quote.id} className="bg-white border border-l-4 border-l-[#D4AF37] border-stone-200 rounded-xl p-4 space-y-3">
                        <div className="flex justify-between items-baseline">
                          <span className="text-[10px] font-mono text-[#D4AF37] font-bold">{quote.id}</span>
                          <span className="text-xs font-serif font-bold text-[#121212]">
                            {quote.total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-[#121212] truncate">Proposta: {quote.items[0]?.name}</p>
                        <p className="text-[10px] text-[#7C7873]">Envio: {quote.createdAt}</p>
                        <div className="flex space-x-2 pt-1.5">
                          <LuxuryButton 
                            variant="gold" 
                            className="bg-[#D4AF37] text-xs py-1 px-3 w-full"
                            onClick={() => handleApproveQuoteInPortal(quote)}
                          >
                            Aprovar Agora
                          </LuxuryButton>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: REQUEST NEW SERVICE */}
        {activeSubTab === 'solicitar' && (
          <div className="max-w-2xl mx-auto space-y-6 animate-fade" id="client-request-tab">
            <Card>
              <div className="border-b border-stone-100 pb-4 mb-4 select-none">
                <span className="text-[10px] uppercase font-mono text-[#7C7873]">Atendimento Direto CA.RO TECH</span>
                <h3 className="font-serif text-lg font-medium text-gray-900 mt-1">Solicitar Atendimento Técnico e Manutenção</h3>
                <p className="text-xs text-[#7C7873] mt-1">Nossa equipe responderá em até 15 minutos montando uma Proposta com preços justos e equipe habilitada.</p>
              </div>

              <form onSubmit={handleSubmitServiceRequest} className="space-y-4 text-xs text-left">
                <div>
                  <label className="block text-[10px] uppercase font-mono text-gray-600 mb-1">Qual serviço premium você necessita?</label>
                  <select 
                    required
                    className="w-full bg-stone-50 border border-stone-300 rounded-lg p-2.5 font-semibold text-gray-950 focus:outline-none focus:border-[#D4AF37]"
                    value={selectedServiceId}
                    onChange={(e) => setSelectedServiceId(e.target.value)}
                  >
                    <option value="">-- Selecione o serviço desejado --</option>
                    {services.map(s => (
                      <option key={s.id} value={s.id}>{s.name} (Tabela Estimada: R${s.basePrice})</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] uppercase font-mono text-gray-600 mb-1">Preferência de Data Executiva</label>
                    <input 
                      required
                      type="date" 
                      className="w-full bg-stone-50 border border-stone-300 rounded-lg p-2.5" 
                      value={preferredDate}
                      onChange={e=>setPreferredDate(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-mono text-gray-600 mb-1">Foto de Inspeção / Referência do Problema</label>
                    <select 
                      className="w-full bg-stone-50 border border-stone-300 rounded-lg p-2.5"
                      value={pastedImageUrl}
                      onChange={e=>setPastedImageUrl(e.target.value)}
                    >
                      <option value="">Nenhuma imagem cadastrada</option>
                      <option value="https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=400&auto=format&fit=crop&q=60">Simular foto do painel solar no telhado</option>
                      <option value="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=400&auto=format&fit=crop&q=60">Simular foto de mansão para manutenção</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-mono text-gray-600 mb-1">Descrição Detalhada do Problema / Observações do Cliente</label>
                  <textarea 
                    rows={4} 
                    required
                    placeholder="Ex: Gostaria de alinhar a higienização das placas solares bilaterais do condomínio. Há resíduos de argamassa da fachada que estão comprometendo a geração das placas centrais."
                    className="w-full bg-stone-50 border border-stone-300 rounded-lg p-2.5 focus:outline-none"
                    value={extraDescription}
                    onChange={e=>setExtraDescription(e.target.value)}
                  />
                </div>

                <div className="pt-4 border-t border-stone-100 flex justify-end">
                  <LuxuryButton variant="gold" className="w-full sm:w-auto">
                    Enviar Solicitação Técnica
                  </LuxuryButton>
                </div>
              </form>
            </Card>
          </div>
        )}

        {/* TAB 3: PROPOSALS ORÇAMENTOS */}
        {activeSubTab === 'propostas' && (
          <div className="space-y-6 animate-fade" id="client-proposals-tab">
            <h3 className="font-serif text-lg font-medium text-gray-900 pb-2 border-b border-stone-200">Meus Orçamentos & Contratos</h3>
            
            {clientQuotes.length === 0 ? (
              <p className="text-xs text-[#7C7873] font-mono italic">Você não possui faturamento ou propostas cadastradas.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {clientQuotes.map((q) => (
                  <Card key={q.id}>
                    <div className="flex justify-between items-baseline mb-3">
                      <span className="text-[10px] font-mono text-gray-500">{q.id} • Proposta</span>
                      <PremiumBadge label={q.status} type={q.status === 'Convertido em OS' ? 'success' : 'warning'} />
                    </div>

                    <div className="space-y-2 mb-4 text-xs">
                      <h4 className="font-serif font-black text-gray-950 text-sm">Contrato de Múltiplos Serviços</h4>
                      {q.items.map((item, ix) => (
                        <p key={ix} className="font-mono text-[#121212]">• {item.quantity}x {item.name}</p>
                      ))}
                      <p className="text-[#7C7873]">Validade da Proposta Comercial: {q.validityDate}</p>
                      <p className="text-[#1A2F3D] bg-indigo-50 border-l-2 border-indigo-500 p-2 text-[11px]">
                        <strong>Condições de Pagamento:</strong> {q.paymentMethod}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-stone-200 flex justify-between items-center bg-[#FBFBFA] -mx-6 -mb-6 p-6 rounded-b-xl">
                      <div>
                        <p className="text-[10px] font-mono text-[#7C7873]">VALOR ACORDADO</p>
                        <p className="font-mono font-bold text-gray-900 text-lg">
                          {q.total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                        </p>
                      </div>

                      {q.status === 'Enviado' && (
                        <LuxuryButton variant="gold" onClick={() => handleApproveQuoteInPortal(q)}>
                          Aprovar Digitalmente
                        </LuxuryButton>
                      )}
                      
                      {q.status === 'Convertido em OS' && (
                        <PremiumBadge label="Aprovado e Convertido" type="success" />
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: HISTÓRICO DE SERVIÇOS */}
        {activeSubTab === 'servicos' && (
          <div className="space-y-6 animate-fade" id="client-history-tab">
            <h3 className="font-serif text-lg font-medium text-gray-900 pb-2 border-b border-stone-200">Cronograma Histórico e Agendados</h3>
            
            {clientOS.length === 0 ? (
              <p className="text-xs text-[#7C7873] font-mono italic">Análise de histórico ausente no momento.</p>
            ) : (
              <div className="space-y-4">
                {clientOS.map((os) => (
                  <Card key={os.id}>
                    <div className="flex justify-between items-start flex-wrap gap-2">
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <span className="font-mono text-xs font-semibold text-gray-900">{os.id}</span>
                          <PremiumBadge label={os.status} type={os.status === 'Finalizado' ? 'success' : 'neutral'} />
                        </div>
                        <h4 className="text-xs font-bold text-gray-900">{os.serviceName}</h4>
                        <p className="text-[10px] text-[#7C7873]">📍 Local de execução: {os.location}</p>
                      </div>

                      <div className="text-right">
                        <span className="text-[9px] font-mono text-gray-500 block">DATA DILIGENCIADA</span>
                        <span className="font-mono text-xs font-semibold text-gray-900 bg-stone-100 px-2 py-0.5 rounded">
                          {os.dateScheduled} • {os.timeRange}
                        </span>
                      </div>
                    </div>

                    {os.status === 'Finalizado' && (
                      <div className="mt-4 pt-4 border-t border-stone-100 p-3 bg-green-50 text-green-800 text-xs rounded-lg flex justify-between items-center">
                        <p className="font-mono flex items-center">
                          <CheckCircle2 className="w-4 h-4 mr-1.5 text-green-700" /> Relatório Técnico Aprovado e Certificado Gerado com Sucesso.
                        </p>
                        <LuxuryButton variant="outline" className="text-green-800 border-green-700 text-[10px] font-bold" onClick={() => triggerToast('Seu certificado ambiental de conformidade foi salvo na pasta de downloads em alta fidelidade.', 'success')}>
                          Baixar PDF
                        </LuxuryButton>
                      </div>
                    )}
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: ONLINE CHAT SUPPORT */}
        {activeSubTab === 'chat' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-[550px] animate-fade" id="client-chat-tab">
            <div className="bg-white border border-stone-200 rounded-xl p-5 space-y-4 flex flex-col justify-between select-none">
              <div className="space-y-3 text-xs">
                <span className="text-[10px] font-mono text-[#c5a059] uppercase font-bold tracking-wider">CA.RO TECH Exclusive Concierge</span>
                <h3 className="font-serif text-base font-semibold text-[#121212]">Atendimento Dedicado</h3>
                <p className="text-gray-600 leading-relaxed">
                  Converse diretamente com o gerente executivo **Carlos Eduardo** e solicite propostas sob medida ou alteração sutil das datas.
                </p>
              </div>
              <div className="p-3 bg-amber-50 text-[10px] font-mono border-l-2 border-[#D4AF37] text-amber-900">
                ⭐ CANAL DIRETO VIP EXPEDITO SINCRONIZADO COM O ESCRITÓRIO CENTRAL.
              </div>
            </div>

            {/* Simulated Chat Interface */}
            <div className="lg:col-span-2 bg-white border border-stone-200 rounded-xl flex flex-col h-full overflow-hidden">
              {/* Top chat thread info bar */}
              <div className="bg-white px-6 py-3 border-b border-stone-100 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-full bg-[#121212] text-[#D4AF37] font-serif font-black text-xs flex items-center justify-center">
                    CE
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#121212]">Carlos Eduardo (Gerente Concierge)</h4>
                    <p className="text-[10px] text-green-700 font-mono">● Online • Sincronizado</p>
                  </div>
                </div>
              </div>

              {/* Chat Message Box Stream */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-[#FBFBFA]">
                {chatMessagesList.map((msg) => {
                  const isUser = msg.sender === 'client';
                  return (
                    <div key={msg.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[70%] rounded-xl p-3 text-xs ${
                        isUser 
                          ? 'bg-[#121212] text-white rounded-br-none' 
                          : 'bg-white border border-[#E9E6E0] text-[#121212] rounded-bl-none shadow-sm'
                      }`}>
                        <p className="font-mono text-[9px] text-[#7C7873] mb-1">{msg.senderName}</p>
                        <p className="leading-relaxed break-words whitespace-pre-wrap">{msg.message}</p>
                        
                        {msg.attachment && msg.attachment.type === 'image' && (
                          <div className="mt-2 rounded overflow-hidden border border-gray-200">
                            <img src={msg.attachment.url} alt={msg.attachment.name} className="w-full h-auto max-h-32 object-cover" referrerPolicy="no-referrer" />
                            <p className="bg-stone-100 p-1 font-mono text-[9px] text-gray-600 truncate">{msg.attachment.name}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Input Area block */}
              <div className="p-4 border-t border-stone-100 bg-white flex space-x-3">
                <input
                  type="text"
                  placeholder="Escreva sua mensagem aqui para o Concierge..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendChatMessage()}
                  className="flex-1 bg-stone-50 border border-stone-300 rounded-lg px-4 py-2 text-xs font-mono focus:outline-none focus:border-[#D4AF37]"
                />
                <button 
                  onClick={handleSendChatMessage}
                  className="bg-[#D4AF37] hover:bg-[#AA881E] text-white p-2.5 rounded-lg transition"
                >
                  <Send className="w-4 h-4 text-[#121212]" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: PAYMENTS INVOICES */}
        {activeSubTab === 'pagamentos' && (
          <div className="space-y-6 animate-fade" id="client-payments-tab">
            <h3 className="font-serif text-lg font-medium text-gray-900 pb-2 border-b border-stone-200">Minhas Faturas & Faturamento</h3>
            
            {clientInvoices.length === 0 ? (
              <p className="text-xs text-[#7C7873] font-mono italic">Sem faturas pendentes de cobrança no momento.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {clientInvoices.map((inv) => (
                  <Card key={inv.id}>
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-[10px] font-mono text-[#D4AF37] font-semibold">{inv.id}</span>
                      <PremiumBadge label={inv.status} type={inv.status === 'Pago total' ? 'success' : 'warning'} />
                    </div>

                    <div className="space-y-1.5 text-xs text-gray-700 mb-4 text-left">
                      <p className="font-medium text-gray-900 text-sm">{inv.description}</p>
                      <p>Vencimento do Boleto/PIX: <strong>{inv.dueDate}</strong></p>
                      <p>Valor de Faturamento: <strong>{inv.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</strong></p>
                    </div>

                    <div className="pt-4 border-t border-stone-100 flex justify-end space-x-2">
                      {inv.status === 'Aguardando pagamento' ? (
                        <LuxuryButton 
                          variant="gold"
                          onClick={() => {
                            if(confirm(`Pretende realizar a liquidação imediata da fatura ${inv.id} no valor de R$${inv.amount}?`)) {
                              // Direct simulation of paying instantly
                              const matchedFinanceIndex = finances.findIndex(f => f.id === inv.id);
                              if (matchedFinanceIndex !== -1) {
                                finances[matchedFinanceIndex].status = 'Pago total';
                                finances[matchedFinanceIndex].paymentMethod = 'PIX';
                                finances[matchedFinanceIndex].paymentDate = '2026-06-08';
                              }
                              // Send system message thanking
                              const sysMsg: ChatMessage = {
                                id: `tx-msg-${Date.now()}`,
                                clientId: currentClient.id,
                                sender: 'staff',
                                senderName: 'Financeiro CA.RO TECH',
                                message: `Recebemos seu comprovante e confirmamos a liquidação imediata do boleto refid ${inv.id} no valor de R$${inv.amount.toLocaleString('pt-BR')} por PIX Direct. Obrigado de toda a equipe!`,
                                timestamp: new Date().toISOString()
                              };
                              onAddChatMessage(sysMsg);
                              triggerToast('Comprovante de pagamento registrado com sucesso! Nosso financeiro já processou o recebimento.', 'success');
                              setActiveSubTab('inicio');
                            }
                          }}
                        >
                          Pagar via PIX Copia & Cola
                        </LuxuryButton>
                      ) : (
                        <span className="text-xs font-mono text-green-700 font-bold flex items-center">
                          ✓ LIQUIDADO EM {inv.paymentDate} VIA {inv.paymentMethod}
                        </span>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
