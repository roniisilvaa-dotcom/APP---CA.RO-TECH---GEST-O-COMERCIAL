/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ServiceOrder } from '../types';
import { LuxuryButton, PremiumBadge } from './Aesthetics';
import { 
  Calendar, CheckCircle2, MapPin, Phone, Clock, ArrowLeft, Camera, CheckSquare, 
  Square, AlertTriangle, PenTool, Check, Map, Smartphone
} from 'lucide-react';

interface EmployeePortalProps {
  serviceOrders: ServiceOrder[];
  onToggleChecklistItem: (soId: string, index: number) => void;
  onUpdateServiceOrderStatus: (soId: string, status: ServiceOrder['status'], notes?: string) => void;
  onUploadPhotos: (soId: string, type: 'before' | 'after', photoUrl: string) => void;
  onCollectSignature: (soId: string, clientName: string) => void;
  onChangeProfile: (profile: 'admin' | 'employee' | 'client' | 'blueprint') => void;
}

export default function EmployeePortal({
  serviceOrders,
  onToggleChecklistItem,
  onUpdateServiceOrderStatus,
  onUploadPhotos,
  onCollectSignature,
  onChangeProfile
}: EmployeePortalProps) {
  const [selectedOsId, setSelectedOsId] = useState<string | null>(null);
  const [tempNotes, setTempNotes] = useState('');
  const [typedSignName, setTypedSignName] = useState('');
  const [signatureDone, setSignatureDone] = useState(false);

  // Hardcode log technician "Carlos Eduardo"
  const myOrders = serviceOrders.filter(o => o.responsibleStaff === 'Carlos Eduardo');
  const activeOS = serviceOrders.find(o => o.id === selectedOsId);

  const startWork = (osId: string) => {
    onUpdateServiceOrderStatus(osId, 'Em execução');
    alert('Ordem iniciada com sucesso. Vá cumprindo os checklists exigidos de assepsia.');
  };

  const handleUploadSimulated = (osId: string, type: 'before' | 'after') => {
    let dummyUrl = '';
    if (type === 'before') {
      dummyUrl = 'https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=400&auto=format&fit=crop&q=60'; // dusty panel
    } else {
      dummyUrl = 'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=400&auto=format&fit=crop&q=60'; // shining panel
    }
    onUploadPhotos(osId, type, dummyUrl);
    alert(`Mídia fotográfica de "${type === 'before' ? 'Antes' : 'Depois'}" anexada à ordem.`);
  };

  const handleCompleteOrder = (os: ServiceOrder) => {
    if (os.photosBefore.length === 0 || os.photosAfter.length === 0) {
      alert('Atenção: Você precisa obrigatóriamente registrar as fotos de Antes e Depois do serviço para auditoria de luxo.');
      return;
    }
    if (!os.checklist.every(chk => chk.checked)) {
      alert('Verifique todos os itens do checklist operacional antes de fechar o chamado.');
      return;
    }
    if (!typedSignName.trim()) {
      alert('Coleta de assinatura obrigatória. Por favor, digite o nome do titular assinante.');
      return;
    }

    onCollectSignature(os.id, typedSignName);
    onUpdateServiceOrderStatus(os.id, 'Finalizado', tempNotes);
    setSignatureDone(true);
    alert('Parabéns! Ordem de serviço finalizada e transmitida ao backoffice administrativo em tempo real.');
    setSelectedOsId(null);
    setTypedSignName('');
    setTempNotes('');
    setSignatureDone(false);
  };

  return (
    <div className="flex flex-col items-center py-6 bg-[#FAF9F5] min-h-screen font-sans select-none" id="technician-portal-mobile">
      
      {/* Branding switch indicator admin */}
      <div className="mb-4 text-center">
        <p className="text-[10px] text-[#7C7873] font-mono tracking-wider sm:inline hidden">PROTÓTIPO EM DISPOSITIVO MOBILE SMART SEM FIOS • </p>
        <button 
          onClick={() => onChangeProfile('admin')} 
          className="bg-[#121212] text-white hover:bg-[#2c2c2c] text-xs font-mono px-3 py-1 rounded-full cursor-pointer ml-1 inline-block"
        >
          Retornar ao Backoffice Admin Web
        </button>
      </div>

      {/* SKELETON MOBILE CELLPHONE BODY */}
      <div 
        className="w-[375px] h-[780px] bg-[#121212] rounded-[45px] p-3 text-white border-8 border-gray-900 shadow-2xl relative overflow-hidden flex flex-col"
        style={{ fontFamily: 'Inter, sans-serif' }}
      >
        {/* Dynamic Notch Mock */}
        <div className="absolute top-0 left-12 right-12 h-6 bg-gray-900 mx-auto rounded-b-2xl z-50 flex items-center justify-around px-4">
          <div className="w-3 h-3 rounded-full bg-slate-800" />
          <div className="w-14 h-1 rounded-full bg-slate-700" />
        </div>

        {/* Dynamic Bar statuses */}
        <div className="h-8 flex justify-between px-6 items-center text-[11px] font-semibold tracking-wider font-mono text-[#7C7873] flex-shrink-0 mt-2 z-40">
          <span>01:23 SP</span>
          <div className="flex items-center space-x-1.5">
            <span>5G Direct</span>
            <span className="w-4 h-2.5 bg-[#69AF52] rounded-sm inline-block" />
          </div>
        </div>

        {/* APP STREAM AREA */}
        <div className="flex-1 flex flex-col overflow-y-auto px-4 pb-6" id="phone-app-inner bg-[#1A1A1A]">
          
          {/* STATE 1: ORDERS LIST SHEET OF WORKER */}
          {!selectedOsId ? (
            <div className="space-y-5 flex-1 flex flex-col justify-between pt-2">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <div>
                    <span className="text-[9px] font-mono uppercase text-[#D4AF37] tracking-widest">Equipe Operacional</span>
                    <h3 className="font-serif text-lg font-bold">Carlos Eduardo</h3>
                  </div>
                  <span className="bg-[#242424] text-amber-500 border border-amber-500/30 px-2 py-0.5 rounded text-[8px] font-mono font-bold tracking-wider">ON-SITE</span>
                </div>

                <div className="bg-[#213824] text-[#D0E1CC] p-4 rounded-2xl flex items-center space-x-3 text-xs">
                  <CheckCircle2 className="w-5 h-5 flex-shrink-0 text-[#69AF52]" />
                  <div>
                    <p className="font-bold text-white">Sincronização Ativa</p>
                    <p className="text-[10px] text-[#A6C0A0]">Suas ações geram faturamento no painel administrativo.</p>
                  </div>
                </div>

                <div className="space-y-3 pt-2">
                  <h4 className="text-[9px] uppercase font-mono text-[#7C7873] tracking-widest">Minha Agenda Hoje (09/06)</h4>
                  
                  {myOrders.length === 0 ? (
                    <p className="text-xs text-[#7C7873] font-mono italic text-center py-6">Nenhum chamado de trabalho hoje.</p>
                  ) : (
                    myOrders.map(os => (
                      <div 
                        key={os.id}
                        onClick={() => { setSelectedOsId(os.id); setTempNotes(os.technicalNotes); }}
                        className="bg-[#1C1C1C] border border-[#2D2D2D] p-4 rounded-2xl hover:border-amber-500 transition cursor-pointer text-left space-y-3"
                      >
                        <div className="flex justify-between items-center">
                          <span className="text-[9px] font-mono text-amber-500">{os.id}</span>
                          <PremiumBadge label={os.status} type={os.status === 'Finalizado' ? 'success' : 'warning'} />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-white">{os.serviceName}</p>
                          <p className="text-[10px] text-[#7C7873] truncate">📍 {os.clientName}</p>
                        </div>
                        <div className="flex justify-between items-center border-t border-[#2C2C2C] pt-2 text-[10px] font-mono text-[#7C7873]">
                          <span>🕗 Janela: {os.timeRange}</span>
                          <span className="text-amber-500 font-bold">Verificar rota &gt;</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Quick instructions back */}
              <div className="text-center p-3 bg-[#181818] border border-[#2D2D2D] rounded-2xl">
                <p className="text-[9px] text-[#7C7873] font-mono uppercase tracking-wider">Acesso Logístico Integrado</p>
                <p className="text-[10px] text-[#E1DED9] mt-1 lead-normal">
                  Selecione o chamado acima para marcar checklists de assepsia e registrar fotos do telhado técnico.
                </p>
              </div>
            </div>
          ) : (
            
            /* STATE 2: ACTIVE ORDER ACTION PROCESS */
            (() => {
              const os = activeOS;
              if (!os) return null;
              const allDone = os.checklist.every(item => item.checked);

              return (
                <div className="space-y-4 pt-1 text-left animate-fade">
                  {/* Back controller */}
                  <button 
                    onClick={() => { setSelectedOsId(null); setSelectedOsId(null); }}
                    className="flex items-center text-xs text-amber-500 font-mono tracking-wider cursor-pointer mb-2 bg-transparent border-none"
                  >
                    <ArrowLeft className="w-3.5 h-3.5 mr-1" /> Voltar à lista
                  </button>

                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-sm font-bold text-white leading-tight">{os.serviceName}</h3>
                      <p className="text-[9px] font-mono text-[#7C7873]">{os.id} • Cliente: {os.clientName}</p>
                    </div>
                    <PremiumBadge label={os.status} type={os.status === 'Finalizado' ? 'success' : 'warning'} />
                  </div>

                  {/* Operational GPS launcher */}
                  <div className="bg-[#181818] p-3 rounded-2xl border border-[#2D2D2D] space-y-2 text-xs">
                    <p className="flex items-center"><MapPin className="w-4 h-4 mr-2 text-amber-500 flex-shrink-0" /> <span>{os.clientAddress}</span></p>
                    <div className="grid grid-cols-2 gap-2 pt-1 border-t border-[#2D2D2D]">
                      <button 
                        onClick={() => alert(`Simulando abertura de rota Waze coordenadas para Quinta da Baroneza: Rod. Alkindar Km 33.5`)} 
                        className="bg-[#242424] hover:bg-[#323232] text-xs py-1.5 px-3 rounded text-center cursor-pointer font-mono text-[9px] uppercase tracking-wider text-white"
                      >
                        Waze GPS Rota
                      </button>
                      <button 
                        onClick={() => alert('Entrando em contato de telefone diretamente com Marina Camargo')} 
                        className="bg-[#242424] hover:bg-[#323232] text-xs py-1.5 px-3 rounded text-center cursor-pointer font-mono text-[9px] uppercase tracking-wider text-white"
                      >
                        Ligar para Cliente
                      </button>
                    </div>
                  </div>

                  {/* Start OS service */}
                  {os.status === 'Aguardando início' && (
                    <LuxuryButton 
                      variant="gold" 
                      className="w-full text-center py-2.5 font-bold"
                      onClick={() => startWork(os.id)}
                    >
                      ✓ Check-in: Iniciar Serviço
                    </LuxuryButton>
                  )}

                  {/* Checklist togglers */}
                  <div className="space-y-2 pt-1">
                    <h4 className="text-[9px] uppercase font-mono text-[#7C7873] tracking-widest">Verificações de Qualidade</h4>
                    
                    <div className="space-y-2.5 max-h-[160px] overflow-y-auto pr-1">
                      {os.checklist.map((chk, i) => (
                        <div 
                          key={i} 
                          onClick={() => {
                            if (os.status === 'Aguardando início') {
                              alert('Insira o início do chamado acima ("Iniciar Serviço") antes de assinalar checklists de qualidade.');
                              return;
                            }
                            onToggleChecklistItem(os.id, i);
                          }}
                          className={`flex items-start text-[10.5px] font-mono bg-[#1E1E1E] p-2.5 rounded-lg border cursor-pointer ${
                            chk.checked ? 'border-green-800 bg-[#142A19]/30' : 'border-[#2D2D2D]'
                          }`}
                        >
                          <span className="mr-2 flex-shrink-0 mt-0.5 text-amber-500">
                            {chk.checked ? <CheckSquare className="w-3.5 h-3.5 text-[#69AF52]" /> : <Square className="w-3.5 h-3.5 text-[#7C7873]" />}
                          </span>
                          <span className={chk.checked ? 'line-through text-stone-500' : 'text-gray-200'}>{chk.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Photo evidence upload simulation */}
                  <div className="space-y-2 pt-1">
                    <h4 className="text-[9px] uppercase font-mono text-[#7C7873] tracking-widest">Inspeção por Fotos</h4>
                    <div className="grid grid-cols-2 gap-2.5">
                      <button 
                        onClick={() => {
                          if (os.status === 'Aguardando início') {
                            alert('Inicie o serviço primeiro!'); return;
                          }
                          handleUploadSimulated(os.id, 'before');
                        }}
                        className={`bg-[#1E1E1E] p-2 rounded-lg border text-center transition ${os.photosBefore.length > 0 ? 'border-green-800': 'border-[#2D2D2D]'}`}
                      >
                        <Camera className="w-4 h-4 mx-auto mb-1 text-[#D4AF37]" />
                        <span className="text-[9px] font-mono uppercase tracking-wider block text-white">Anexar Antes</span>
                        {os.photosBefore.length > 0 && <span className="text-[8px] text-green-700 font-mono font-bold">Foto Atribuída</span>}
                      </button>

                      <button 
                        onClick={() => {
                          if (os.status === 'Aguardando início') {
                            alert('Inicie o serviço primeiro!'); return;
                          }
                          handleUploadSimulated(os.id, 'after');
                        }}
                        className={`bg-[#1E1E1E] p-2 rounded-lg border text-center transition ${os.photosAfter.length > 0 ? 'border-green-800': 'border-[#2D2D2D]'}`}
                      >
                        <Camera className="w-4 h-4 mx-auto mb-1 text-[#D4AF37]" />
                        <span className="text-[9px] font-mono uppercase tracking-wider block text-white">Anexar Depois</span>
                        {os.photosAfter.length > 0 && <span className="text-[8px] text-green-700 font-mono font-bold">Foto Atribuída</span>}
                      </button>
                    </div>
                  </div>

                  {/* Technical Notes notes */}
                  <div className="space-y-1.5 pt-1">
                    <span className="text-[9px] uppercase font-mono text-[#7C7873] tracking-widest">Observações Técnicas</span>
                    <textarea 
                      placeholder="Anote diagnósticos, eficiência de ganho de kW observados ou observações da infraestrutura..."
                      className="w-full bg-[#1C1C1C] text-xs text-white border border-[#2D2D2D] rounded-lg p-2 focus:outline-none"
                      rows={2}
                      value={tempNotes}
                      onChange={e=>setTempNotes(e.target.value)}
                    />
                  </div>

                  {/* Collect digital touchscreen signature */}
                  <div className="space-y-1.5 pt-1">
                    <span className="text-[9px] uppercase font-mono text-[#7C7873] tracking-widest">Coleta de Assinatura do Cliente</span>
                    <input 
                      placeholder="Nome do titular que autorizou recebimento" 
                      type="text" 
                      className="w-full bg-[#1C1C1C] text-xs text-white border border-[#2D2D2D] rounded-lg p-2 focus:outline-none"
                      value={typedSignName}
                      onChange={e=>setTypedSignName(e.target.value)}
                    />
                  </div>

                  {/* Complete Action Button */}
                  {os.status !== 'Finalizado' && (
                    <LuxuryButton 
                      variant="gold" 
                      className="w-full text-center py-2.5 font-bold mt-2"
                      onClick={() => handleCompleteOrder(os)}
                    >
                      ✓ Registrar Conclusão / Enviar OS
                    </LuxuryButton>
                  )}
                </div>
              );
            })()
          )}
        </div>

        {/* Dynamic Home Indicator Bar */}
        <div className="h-5 flex items-center justify-center flex-shrink-0">
          <div className="w-32 h-1 bg-white/40 rounded-full" />
        </div>
      </div>
    </div>
  );
}
