/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Client, Service, Quote, ServiceOrder, RecurrenceSetting, ChatMessage, ChatThread, FinanceRecord, StaffUser } from '../types';

// ─────────────────────────────────────────────────────────────
// APP ZERADO — pronto para receber dados reais do cliente.
// Apenas as contas de acesso vêm pré-criadas. Tudo o mais começa vazio.
// ─────────────────────────────────────────────────────────────

export const INITIAL_CLIENTS: Client[] = [];

export const INITIAL_SERVICES: Service[] = [];

export const INITIAL_QUOTES: Quote[] = [];

export const INITIAL_SERVICE_ORDERS: ServiceOrder[] = [];

export const INITIAL_RECURRENCES: RecurrenceSetting[] = [];

export const INITIAL_FINANCE: FinanceRecord[] = [];

export const INITIAL_CHAT_THREADS: ChatThread[] = [];

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [];

export const INITIAL_STAFF_USERS: StaffUser[] = [
  {
    id: 'st-adm',
    name: 'Administrador CA.RO',
    email: 'adm@carostudio.com.br',
    login: 'admcaro',
    password: 'admcaro',
    role: 'admin',
    status: 'Ativo',
    permissions: {
      dashboard: true,
      crm: true,
      services: true,
      quotes: true,
      orders: true,
      calendar: true,
      finance: true,
      permissions: true
    }
  },
  {
    id: 'st-dev',
    name: 'Desenvolvedor CA.RO',
    email: 'dev@carostudio.com.br',
    login: 'devcaro',
    password: 'devcaro',
    role: 'developer',
    status: 'Ativo',
    permissions: {
      dashboard: true,
      crm: true,
      services: true,
      quotes: true,
      orders: true,
      calendar: true,
      finance: true,
      permissions: true
    }
  }
];
