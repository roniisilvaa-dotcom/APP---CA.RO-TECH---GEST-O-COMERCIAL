/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Client {
  id: string;
  name: string;
  document: string; // CPF or CNPJ
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  city: string;
  type: 'VIP' | 'Corporate' | 'Premium';
  responsibleStaff: string;
  status: 'Ativo' | 'Inativo';
  notes: string;
}

export interface Service {
  id: string;
  name: string;
  category: string;
  description: string;
  basePrice: number;
  estimatedCost: number;
  standardDuration: string; // e.g. "4h"
  suggestedRecurrence: string; // e.g. "A cada 6 meses"
  checklistPreset: string[]; // checklist items
  responsibleTeam: string;
  materialsNeeded: string;
  notes: string;
  status: 'Ativo' | 'Inativo';
}

export interface QuoteServiceItem {
  id: string; // unique for item list
  serviceId: string;
  name: string;
  category: string;
  quantity: number;
  unitPrice: number;
}

export interface Quote {
  id: string;
  clientId: string;
  clientName: string;
  clientEmail: string;
  clientPhone?: string;
  items: QuoteServiceItem[];
  discount: number;
  subtotal: number;
  total: number;
  validityDate: string;
  paymentMethod: string;
  executionTerm: string;
  notes: string;
  status: 'Rascunho' | 'Enviado' | 'Visualizado' | 'Em negociação' | 'Aprovado' | 'Recusado' | 'Cancelado' | 'Convertido em OS';
  createdAt: string;
}

export interface ServiceOrderChecklistItem {
  label: string;
  checked: boolean;
}

export interface ServiceOrder {
  id: string;
  quoteId: string;
  clientId: string;
  clientName: string;
  clientAddress: string;
  serviceId: string;
  serviceName: string;
  responsibleStaff: string;
  teamName: string;
  dateScheduled: string;
  timeRange: string;
  estimatedDuration: string;
  location: string;
  checklist: ServiceOrderChecklistItem[];
  photosBefore: string[];
  photosAfter: string[];
  technicalNotes: string;
  status: 'Aguardando início' | 'Em produção' | 'Em deslocamento' | 'Em execução' | 'Em revisão' | 'Aguardando cliente' | 'Finalizado' | 'Entregue' | 'Cancelado';
  suggestedNextRecurrenceDate?: string;
  clientSignature?: string; // Base64 or signed name
  updatedAt: string;
}

export interface RecurrenceSetting {
  id: string;
  clientId: string;
  clientName: string;
  serviceId: string;
  serviceName: string;
  lastExecutionDate: string;
  frequency: string; // e.g. "6 meses"
  nextSuggestedDate: string;
  internalNotification: boolean;
  clientNotification: boolean;
  status: 'Ativo' | 'Pausado' | 'Cancelado' | 'Aguardando contato' | 'Agendado' | 'Executado';
  responsibleStaff: string;
}

export interface ChatMessage {
  id: string;
  clientId: string;
  sender: 'client' | 'staff';
  senderName: string;
  message: string;
  timestamp: string;
  attachment?: {
    type: 'image' | 'document' | 'location';
    url: string;
    name: string;
  };
}

export interface ChatThread {
  clientId: string;
  clientName: string;
  lastMessage: string;
  lastTimestamp: string;
  unreadCount: number;
  status: 'Novo' | 'Em atendimento' | 'Aguardando cliente' | 'Aguardando empresa' | 'Encerrado';
  assignedStaff: string;
}

export interface FinanceRecord {
  id: string;
  description: string;
  type: 'receber' | 'pagar';
  category: string;
  amount: number;
  dueDate: string;
  paymentDate?: string;
  status: 'Aguardando pagamento' | 'Pago parcial' | 'Pago total' | 'Vencido' | 'Cancelado' | 'Reembolsado';
  paymentMethod?: 'Dinheiro' | 'PIX' | 'Cartão de débito' | 'Cartão de crédito' | 'Boleto' | 'Transferência bancária' | 'Outros';
  clientId?: string;
  clientName?: string;
  quoteId?: string;
  centerOfCost: string;
  receiptUrl?: string;
  recurring?: boolean; // despesa/receita fixa mensal
}

export interface StaffUser {
  id: string;
  name: string;
  email: string;
  login: string; // username used to sign in
  password?: string;
  role: 'admin' | 'employee' | 'developer';
  permissions: {
    dashboard: boolean;
    crm: boolean;
    services: boolean;
    quotes: boolean;
    orders: boolean;
    calendar: boolean;
    finance: boolean;
    permissions: boolean; // permission to edit other staff or manage team accesses
  };
  status: 'Ativo' | 'Inativo';
}

