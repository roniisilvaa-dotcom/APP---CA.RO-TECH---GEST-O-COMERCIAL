/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Client, Service, Quote, ServiceOrder, RecurrenceSetting, ChatMessage, ChatThread, FinanceRecord, StaffUser } from '../types';

export const INITIAL_CLIENTS: Client[] = [
  {
    id: 'cli-1',
    name: 'Condomínio Quinta da Baroneza (Lote 42)',
    document: '12.345.678/0001-90',
    phone: '(11) 99122-3344',
    whatsapp: '11991223344',
    email: 'marina.orleans@baroneza.corp',
    address: 'Rod. Alkindar Monteiro Junqueira, Km 33.5',
    city: 'Bragança Paulista - SP',
    type: 'VIP',
    responsibleStaff: 'Carlos Eduardo',
    status: 'Ativo',
    notes: 'Residência de alto padrão. Exige técnicos devidamente trajados, identificados e com certificados de segurança NR-35 e NR-10.'
  },
  {
    id: 'cli-2',
    name: 'Eduardo Villas-Bôas Estaleiros',
    document: '23.456.789/0001-22',
    phone: '(21) 98111-5566',
    whatsapp: '21981115566',
    email: 'eduardo@villasboas.com.br',
    address: 'Av. Marina Premium de Angra, Hangar 12',
    city: 'Angra dos Reis - RJ',
    type: 'Corporate',
    responsibleStaff: 'Juliana Mendes',
    status: 'Ativo',
    notes: 'Cliente corporativo marítimo. Faturamento mensal recorrente. Contatos através da secretaria executiva.'
  },
  {
    id: 'cli-3',
    name: 'Clínica Odontológica Dr. Mário Covas',
    document: '34.567.890/0001-11',
    phone: '(11) 98765-4321',
    whatsapp: '11987654321',
    email: 'financeiro@clinicacovas.com.br',
    address: 'Alameda Lorena, 1420 - Jardins',
    city: 'São Paulo - SP',
    type: 'Premium',
    responsibleStaff: 'Carlos Eduardo',
    status: 'Ativo',
    notes: 'Exige agendamentos fora do horário de atendimento clínico (preferência sábados à tarde ou domingos).'
  },
  {
    id: 'cli-4',
    name: 'Helena Ribeiro de Camargo',
    document: '456.789.012-34',
    phone: '(11) 97111-8899',
    whatsapp: '11971118899',
    email: 'helena.ribeiro@outlook.com',
    address: 'Rua Bela Cintra, 2350 - Ap 210',
    city: 'São Paulo - SP',
    type: 'Premium',
    responsibleStaff: 'Lucas Alencar',
    status: 'Ativo',
    notes: 'Solicitou atendimento extremamente discreto e silencioso pela manhã.'
  }
];

export const INITIAL_SERVICES: Service[] = [
  {
    id: 'srv-1',
    name: 'Limpeza Crítica de Placa Solar Indutiva',
    category: 'Energia Solar',
    description: 'Saneamento técnico ultra-acabado de micro-fissuras, remoção de incrustações, poeira mineral e dejetos orgânicos com nanotecnologia repelente de água (deixa película protetora anti-estática por meses).',
    basePrice: 1200.00,
    estimatedCost: 350.00,
    standardDuration: '4h',
    suggestedRecurrence: 'A cada 6 meses',
    checklistPreset: [
      'Registro fotográfico de inspeção inicial (Controle de Danos)',
      'Aferição de eficiência técnica (Input/Output gerado em kW)',
      'Limpeza seca com cerdas microscópicas anti-fricção',
      'Lavagem hidrossolúvel com sabão neutro ionizado e água desmineralizada',
      'Aplicação de camada de nano-selante repelente de sujidade',
      'Registro fotográfico pós-execução (Reflexo e Pureza)',
      'Coleta de assinatura eletrônica do responsável no local'
    ],
    responsibleTeam: 'Equipe Alpha Solar (NR-10/NR-35)',
    materialsNeeded: 'Polímero Nano-Selante, Escova de Cerdas Ultra Soft Alemã, Água Desmineralizada em Tanque Pressurizado.',
    notes: 'Garante o ganho de até 25% de conversão de geração solar térmica após a conclusão do serviço.',
    status: 'Ativo'
  },
  {
    id: 'srv-2',
    name: 'Revitalização e Detalhamento Marítimo Gelcoat',
    category: 'Marítimo',
    description: 'Tratamento de alto padrão de lanchas, iates e barcos a motor. Remoção de amarelado da fibra de vidro, polimento técnico duplo de espelhamento e impermeabilização química de estofados náuticos externos.',
    basePrice: 4800.00,
    estimatedCost: 1100.00,
    standardDuration: '8h',
    suggestedRecurrence: 'A cada 3 meses',
    checklistPreset: [
      'Lavagem prévia com shampoo desengraxante náutico ph neutro',
      'Descontaminação química e física da fibra de vidro (Claybar)',
      'Mascaramento de borrachas, cromados e tecidos',
      'Polimento de corte com boina de lã de carneiro de dupla densidade',
      'Espelhamento e aplicação de cera de fusão de carnaúba pura e quartzo liquido',
      'Revitalização e selagem de inox/cromados com pasta de óxido premium',
      'Impermeabilização do estofado exposto ao clima marino'
    ],
    responsibleTeam: 'Equipe Náutica Especialista',
    materialsNeeded: 'Quartzo Líquido Selante, Boina Meguiars de Corte, Composto Menzerna Premium de Lustro',
    notes: 'Proporciona máxima retenção de brilho e proteção contra salinidade abrasiva extrema por 180 dias.',
    status: 'Ativo'
  },
  {
    id: 'srv-3',
    name: 'Sanitização de Filtros e Dutos de Climatização Central',
    category: 'Climatização',
    description: 'Processo completo de assepsia, desinfecção bacteriológica por atomização de quaternário de amônia de 5ª geração em dutos centrais, e limpeza de condensadores industriais/residenciais.',
    basePrice: 1500.00,
    estimatedCost: 280.00,
    standardDuration: '3h',
    suggestedRecurrence: 'A cada 6 meses',
    checklistPreset: [
      'Análise prévia de temperatura e velocidade de fluxo de ar',
      'Desmontagem elegante de difusores térmicos',
      'Limpeza física profunda de filtros de nylon/carvão ativado',
      'Aplicação sob pressão de bactericida concentrado de fragrância sofisticada',
      'Atomização termo-nebulizadora na rede estrutural de dutos',
      'Remontagem estrutural e aferição final com anemômetro digital',
      'Emissão de laudo técnico de purificação antimicrobiana'
    ],
    responsibleTeam: 'Técnico Especialista Clima',
    materialsNeeded: 'Quaternário de Amônia de 5ª Geração, Termo-nebulizador Atomizado, Anemômetro Digital',
    notes: 'Fundamental para prevenção de surtos e conformidade com os mais rígidos padrões sanitários executivos.',
    status: 'Ativo'
  },
  {
    id: 'srv-4',
    name: 'Gestão Residencial Maison Concierge',
    category: 'Maison Concierge',
    description: 'Inspeção geral e manutenções preventivas integradas de mansões urbanas e de veraneio. Cobertura de hidráulica fina, elétrica cenográfica, funcionamento do cabeamento lógico, piscinas e irrigação automatizada.',
    basePrice: 3200.00,
    estimatedCost: 500.00,
    standardDuration: '6h',
    suggestedRecurrence: 'Mensal',
    checklistPreset: [
      'Varredura de painéis elétricos por câmera termográfica termossensível',
      'Teste de estanqueidade e fluxo hidráulico de válvulas gourmet e monocomando',
      'Análise de cloro, PH e assepsia do filtro de piscina automatizada',
      'Medição de acionadores de irrigação por zonas do jardim e canteiros',
      'Verificação técnica de geradores elétricos, Nobreaks e central de portaria',
      'Relatório de diagnóstico preventivo assinado digitalmente'
    ],
    responsibleTeam: 'Supervisor de Instalações Premium',
    materialsNeeded: 'Câmera Termográfica FLIR, Kit de Análise Química Digital de Água, Maleta de Ferramentas de Precisão',
    notes: 'Serviço de alta fidelidade e recorrência constante, gerando extrema tranquilidade à diretoria familiar.',
    status: 'Ativo'
  }
];

export const INITIAL_QUOTES: Quote[] = [
  {
    id: 'ORC-2026-001',
    clientId: 'cli-1',
    clientName: 'Condomínio Quinta da Baroneza (Lote 42)',
    clientEmail: 'marina.orleans@baroneza.corp',
    items: [
      {
        id: 'item-1',
        serviceId: 'srv-1',
        name: 'Limpeza Crítica de Placa Solar Indutiva',
        category: 'Energia Solar',
        quantity: 2,
        unitPrice: 1200.00
      },
      {
        id: 'item-2',
        serviceId: 'srv-4',
        name: 'Gestão Residencial Maison Concierge',
        category: 'Maison Concierge',
        quantity: 1,
        unitPrice: 3200.00
      }
    ],
    discount: 400.00,
    subtotal: 5600.00,
    total: 5200.00,
    validityDate: '2026-07-15',
    paymentMethod: 'PIX ou Boleto Bancário à Vista',
    executionTerm: 'Até 5 dias úteis pós-apreciação',
    notes: 'Consideração especial com 10% de desconto corporativo para novas instalações e acompanhamento periódico semestral sugerido.',
    status: 'Convertido em OS',
    createdAt: '2026-06-02'
  },
  {
    id: 'ORC-2026-002',
    clientId: 'cli-2',
    clientName: 'Eduardo Villas-Bôas Estaleiros',
    clientEmail: 'eduardo@villasboas.com.br',
    items: [
      {
        id: 'item-3',
        serviceId: 'srv-2',
        name: 'Revitalização e Detalhamento Marítimo Gelcoat',
        category: 'Marítimo',
        quantity: 1,
        unitPrice: 4800.00
      }
    ],
    discount: 300.00,
    subtotal: 4800.00,
    total: 4500.00,
    validityDate: '2026-07-01',
    paymentMethod: 'Faturamento de Crédito 30 dias',
    executionTerm: 'Agendamento imediato em hangar prioritário',
    notes: 'Exclusividade para Iate Azimut 60 pés hospedado no estaleiro.',
    status: 'Em negociação',
    createdAt: '2026-06-05'
  },
  {
    id: 'ORC-2026-003',
    clientId: 'cli-3',
    clientName: 'Clínica Odontológica Dr. Mário Covas',
    clientEmail: 'financeiro@clinicacovas.com.br',
    items: [
      {
        id: 'item-4',
        serviceId: 'srv-3',
        name: 'Sanitização de Filtros e Dutos de Climatização Central',
        category: 'Climatização',
        quantity: 1,
        unitPrice: 1500.00
      }
    ],
    discount: 0.00,
    subtotal: 1500.00,
    total: 1500.00,
    validityDate: '2026-06-30',
    paymentMethod: 'Cartão de Crédito 3x Sem Juros',
    executionTerm: 'Sábado letivo fora da atividade de consultório',
    notes: 'Exige envio prévio de dados funcionais e fichas de EPI.',
    status: 'Enviado',
    createdAt: '2026-06-07'
  }
];

export const INITIAL_SERVICE_ORDERS: ServiceOrder[] = [
  {
    id: 'OS-2026-1001',
    quoteId: 'ORC-2026-001',
    clientId: 'cli-1',
    clientName: 'Condomínio Quinta da Baroneza (Lote 42)',
    clientAddress: 'Rod. Alkindar Monteiro Junqueira, Km 33.5 - Bragança Paulista - SP',
    serviceId: 'srv-1',
    serviceName: 'Limpeza Crítica de Placa Solar Indutiva',
    responsibleStaff: 'Carlos Eduardo',
    teamName: 'Equipe Alpha Solar (NR-10/NR-35)',
    dateScheduled: '2026-06-09',
    timeRange: '08:00 às 12:00',
    estimatedDuration: '4h',
    location: 'Quinta da Baroneza Lote 42 - Telhado Sul',
    checklist: [
      { label: 'Registro fotográfico de inspeção inicial (Controle de Danos)', checked: true },
      { label: 'Aferição de eficiência técnica (Input/Output gerado em kW)', checked: true },
      { label: 'Limpeza seca com cerdas microscópicas anti-fricção', checked: false },
      { label: 'Lavagem hidrossolúvel com sabão neutro ionizado e água desmineralizada', checked: false },
      { label: 'Aplicação de camada de nano-selante repelente de sujidade', checked: false },
      { label: 'Registro fotográfico pós-execução (Reflexo e Pureza)', checked: false },
      { label: 'Coleta de assinatura eletrônica do responsável no local', checked: false }
    ],
    photosBefore: [
      'https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=400&auto=format&fit=crop&q=60&ixlib=rb-4.0.3' // dusty solar panel
    ],
    photosAfter: [],
    technicalNotes: 'Inspeção térmica inicial apontou obstrução de eficiência de 18% devido a fezes e poeira rústica de construção civil adjacente.',
    status: 'Aguardando início',
    suggestedNextRecurrenceDate: '2026-12-09',
    updatedAt: '2026-06-08T01:23:04Z'
  },
  {
    id: 'OS-2026-1002',
    quoteId: 'ORC-2026-001',
    clientId: 'cli-1',
    clientName: 'Condomínio Quinta da Baroneza (Lote 42)',
    clientAddress: 'Rod. Alkindar Monteiro Junqueira, Km 33.5 - Bragança Paulista - SP',
    serviceId: 'srv-4',
    serviceName: 'Gestão Residencial Maison Concierge',
    responsibleStaff: 'Carlos Eduardo',
    teamName: 'Supervisor de Instalações Premium',
    dateScheduled: '2026-06-10',
    timeRange: '13:00 às 19:00',
    estimatedDuration: '6h',
    location: 'Quinta da Baroneza Lote 42 - Casa Principal',
    checklist: [
      { label: 'Varredura de painéis elétricos por câmera termográfica termossensível', checked: true },
      { label: 'Teste de estanqueidade e fluxo hidráulico de válvulas gourmet e monocomando', checked: true },
      { label: 'Análise de cloro, PH e assepsia do filtro de piscina automatizada', checked: true },
      { label: 'Medição de acionadores de irrigação por zonas do jardim e canteiros', checked: true },
      { label: 'Verificação técnica de geradores elétricos, Nobreaks e central de portaria', checked: true },
      { label: 'Relatório de diagnóstico preventivo assinado digitalmente', checked: true }
    ],
    photosBefore: [
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=400&auto=format&fit=crop&q=60' // premium mansion estate
    ],
    photosAfter: [
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=400&auto=format&fit=crop&q=60' // premium tidy estate
    ],
    technicalNotes: 'Painéis elétricos operando em perfeitas temperaturas de segurança (máximo 34°C registrado). Piscina necessitou reposição mínima de regulador de PH da central autônoma.',
    status: 'Finalizado',
    suggestedNextRecurrenceDate: '2026-07-10',
    clientSignature: 'Marina de Orleans C. Camargo',
    updatedAt: '2026-06-07T18:00:00Z'
  }
];

export const INITIAL_RECURRENCES: RecurrenceSetting[] = [
  {
    id: 'REC-001',
    clientId: 'cli-1',
    clientName: 'Condomínio Quinta da Baroneza (Lote 42)',
    serviceId: 'srv-1',
    serviceName: 'Limpeza Crítica de Placa Solar Indutiva',
    lastExecutionDate: '2025-12-09',
    frequency: '6 meses',
    nextSuggestedDate: '2026-06-09',
    internalNotification: true,
    clientNotification: true,
    status: 'Agendado',
    responsibleStaff: 'Carlos Eduardo'
  },
  {
    id: 'REC-002',
    clientId: 'cli-2',
    clientName: 'Eduardo Villas-Bôas Estaleiros',
    serviceId: 'srv-2',
    serviceName: 'Revitalização e Detalhamento Marítimo Gelcoat',
    lastExecutionDate: '2026-03-05',
    frequency: '3 meses',
    nextSuggestedDate: '2026-06-05',
    internalNotification: true,
    clientNotification: false,
    status: 'Aguardando contato',
    responsibleStaff: 'Juliana Mendes'
  }
];

export const INITIAL_FINANCE: FinanceRecord[] = [
  {
    id: 'FIN-2026-001',
    description: 'OS-2026-1002 - Gestão Residencial Maison Concierge',
    type: 'receber',
    category: 'Maison Concierge',
    amount: 3200.00,
    dueDate: '2026-06-15',
    paymentDate: '2026-06-07',
    status: 'Pago total',
    paymentMethod: 'PIX',
    clientId: 'cli-1',
    clientName: 'Condomínio Quinta da Baroneza (Lote 42)',
    quoteId: 'ORC-2026-001',
    centerOfCost: 'Centro de Receita Bruta Residencial'
  },
  {
    id: 'FIN-2026-002',
    description: 'OS-2026-1001 - Pré-Faturamento Limpeza Solar',
    type: 'receber',
    category: 'Energia Solar',
    amount: 2000.00,
    dueDate: '2026-06-20',
    status: 'Aguardando pagamento',
    clientId: 'cli-1',
    clientName: 'Condomínio Quinta da Baroneza (Lote 42)',
    quoteId: 'ORC-2026-001',
    centerOfCost: 'Centro de Receita Bruta Residencial'
  },
  {
    id: 'FIN-2026-003',
    description: 'Compra de Suprimentos Nano-Selantes Alemães Bosch',
    type: 'pagar',
    category: 'Material de Consumo',
    amount: 850.00,
    dueDate: '2026-06-10',
    paymentDate: '2026-06-05',
    status: 'Pago total',
    paymentMethod: 'Cartão de crédito',
    centerOfCost: 'Custos Diretos Operacionais'
  },
  {
    id: 'FIN-2026-004',
    description: 'Folha de Pagamento Técnicos Autônomos (Lote Baroneza)',
    type: 'pagar',
    category: 'Folha Operacional',
    amount: 1400.00,
    dueDate: '2026-06-12',
    status: 'Aguardando pagamento',
    centerOfCost: 'Custos Diretos Operacionais'
  },
  {
    id: 'FIN-2026-005',
    description: 'Assinatura Anual Software de Automação de Rotas GPS',
    type: 'pagar',
    category: 'Serviços de Tecnologia',
    amount: 350.00,
    dueDate: '2026-06-25',
    status: 'Aguardando pagamento',
    centerOfCost: 'Custo de Operação Administrativa'
  }
];

export const INITIAL_CHAT_THREADS: ChatThread[] = [
  {
    clientId: 'cli-1',
    clientName: 'Marina Camargo (Baroneza Lote 42)',
    lastMessage: 'Olá! Consegue me confirmar se os técnicos chegam às 08h mesmo amanhã?',
    lastTimestamp: '2026-06-08T01:10:00Z',
    unreadCount: 1,
    status: 'Aguardando empresa',
    assignedStaff: 'Carlos Eduardo'
  },
  {
    clientId: 'cli-2',
    clientName: 'Estaleiro Villas-Bôas (Eduardo)',
    lastMessage: 'Perfeito, o orçamento n° 002 está aprovado. Pode emitir o faturamento comercial.',
    lastTimestamp: '2026-06-07T16:45:00Z',
    unreadCount: 0,
    status: 'Em atendimento',
    assignedStaff: 'Juliana Mendes'
  },
  {
    clientId: 'cli-3',
    clientName: 'Clínica Odonto Dr. Mário Covas',
    lastMessage: 'Gostaria de solicitar um novo orçamento para higienização completa das salas cirúrgicas também.',
    lastTimestamp: '2026-06-08T00:50:00Z',
    unreadCount: 0,
    status: 'Novo',
    assignedStaff: 'Juliana Mendes'
  }
];

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 'm-1',
    clientId: 'cli-1',
    sender: 'client',
    senderName: 'Marina Camargo',
    message: 'Olá, bom dia! Gostei muito do atendimento anterior na manutenção residencial Concierge.',
    timestamp: '2026-06-07T09:00:00Z'
  },
  {
    id: 'm-2',
    clientId: 'cli-1',
    sender: 'staff',
    senderName: 'Carlos Eduardo',
    message: 'Muito bom dia Marina! Ficamos extremamente felizes que o serviço atendeu os exigentes padrões de sua residência. Em que podemos servir hoje?',
    timestamp: '2026-06-07T09:05:00Z'
  },
  {
    id: 'm-3',
    clientId: 'cli-1',
    sender: 'client',
    senderName: 'Marina Camargo',
    message: 'Gostaria de fechar o orçamento que vocês enviaram para limpeza de alta eficiência das minhas placas solares bilaterais do anexo sul.',
    timestamp: '2026-06-07T09:15:00Z'
  },
  {
    id: 'm-4',
    clientId: 'cli-1',
    sender: 'staff',
    senderName: 'Carlos Eduardo',
    message: 'Excelente escolha. Acabei de converter seu orçamento aprovado na Ordem de Serviço OS-2026-1001 e agendei a execução para amanhã, dia 09/06, na janela das 08:00 às 12:00. Seguem fotos que você havia nos enviado anteriormente.',
    timestamp: '2026-06-07T09:20:00Z'
  },
  {
    id: 'm-5',
    clientId: 'cli-1',
    sender: 'client',
    senderName: 'Marina Camargo',
    message: 'Excelente! Segue uma imagem atual do telhado técnico para a sua equipe.',
    timestamp: '2026-06-07T09:22:00Z',
    attachment: {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=400&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
      name: 'Telhado_Pre_Inspeção.png'
    }
  },
  {
    id: 'm-6',
    clientId: 'cli-1',
    sender: 'client',
    senderName: 'Marina Camargo',
    message: 'Olá! Consegue me confirmar se os técnicos chegam às 08h mesmo amanhã?',
    timestamp: '2026-06-08T01:10:00Z'
  }
];

export const INITIAL_STAFF_USERS: StaffUser[] = [
  {
    id: 'st-1',
    name: 'Carlos Eduardo (Admin)',
    email: 'admin@carotech.com',
    password: 'admin123',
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
    id: 'st-2',
    name: 'Juliana Mendes (Funcionário)',
    email: 'tecnico@carotech.com',
    password: 'tecnico123',
    role: 'employee',
    status: 'Ativo',
    permissions: {
      dashboard: true,
      crm: true,
      services: false,
      quotes: true,
      orders: true,
      calendar: true,
      finance: false,
      permissions: false
    }
  },
  {
    id: 'st-3',
    name: 'Ricardo Mota (Especialista)',
    email: 'ricardo@carotech.com',
    password: 'tecnico123',
    role: 'employee',
    status: 'Ativo',
    permissions: {
      dashboard: true,
      crm: false,
      services: false,
      quotes: false,
      orders: true,
      calendar: true,
      finance: false,
      permissions: false
    }
  }
];

