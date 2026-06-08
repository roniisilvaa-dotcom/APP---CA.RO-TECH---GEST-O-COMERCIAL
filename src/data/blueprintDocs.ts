/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface BlueprintTopic {
  id: number;
  title: string;
  category: string;
  markdownContent: string;
}

export const BLUEPRINT_TOPICS: BlueprintTopic[] = [
  {
    id: 1,
    title: 'Descrição Completa do Sistema',
    category: 'Arquitetura Conceitual',
    markdownContent: `
# CA.RO Maison Service Platform – Descrição do Sistema

O **CA.RO Maison Service Platform** (ou **CA.RO Prime Gestão**) é um ecossistema tecnológico premium desenvolvido para intermediar a gestão de operações comerciais, controle financeiro refinado e interação contínua entre empresas prestadoras de múltiplos serviços de alto padrão, seus técnicos operacionais e seus clientes finais VIP ou corporativos.

Inspirado na excelência operacional, discrição extrema e design minimalista das maiores instituições de private banking e marcas de luxo europeias, o sistema otimiza o ciclo de atendimento desde a captação do cliente (CRM), passando pelo envio de propostas comerciais de alto impacto (Orçamentos), execução técnica transparente com evidências (Ordens de Serviço assistidas por fotos de antes e depois) até o controle integral do balanço corporativo (Controle Financeiro de duas vias e Fluxo de Caixa).

### Proposta de Valor
* **Para a Diretoria e Gestão:** Controle total da operação em tempo real através de dashboards executivos limpos de dados poluídos e com fortes indicadores gráficos de conversão e lucratividade.
* **Para a Linha Operacional:** Acesso a uma "Área Mobile" simplificada que guia o técnico pelo roteiro diário do serviço, checklists obrigatórios de conformidade e anexação rápida de fotos.
* **Para os Clientes VIP:** Um portal transparente de luxo onde aprovam orçamentos com um toque, conversam diretamente com consultores em tempo real por chat próprio integrado e acompanham o status de sua propriedade sem complexidades.
`
  },
  {
    id: 2,
    title: 'Lista de Módulos Estruturais',
    category: 'Arquitetura Conceitual',
    markdownContent: `
# Catálogo de Módulos de Software

A plataforma possui 12 módulos funcionais e intercomunicáveis:

1. **Dashboard Executivo:** Monitoramento de KPI macro de faturamento, metas de faturamento, taxa de conversão e orçamentos abertos.
2. **CRM / Clientes:** Registro elegante da ficha detalhada de cada residência, históricos, contatos preferenciais e mapeamento de tipo (Corporate/VIP).
3. **Catálogo de Serviços:** Configuração de serviços de alto padrão, tempos estimados de execução, checklist inerente ao padrão de qualidade e materiais necessários.
4. **Gerador de Orçamentos:** Criação de orçamentos elegantes e profissionais, cálculo automático de subtotal, desconto corporativo e expiração dinâmica.
5. **PDF Engine Premium:** Renderização de propostas comerciais em layout com tipografia requintada e assinatura contratual em campo digital.
6. **Ordens de Serviço Autônomas:** Processamento de orçamentos aprovados convertidos imediatamente em ordens de trabalho na agenda.
7. **Agenda Inteligente Cooperativa:** Visualização multiplataforma (dia/semana/mês) otimizando rotas de equipe com base nas localizações das O.S.
8. **Motor de Recorrências:** Lembretes de manutenção periódicos e preventivos automáticos baseados na frequência contratual do serviço (ex: limpeza de placas solares a cada 6 meses).
9. **Chat Online Integrado:** Canal direto e focado de conversações, anexos, localizações e dados do serviço entre cliente final e recepção/técnico.
10. **Portal do Cliente (Mobile First WEB/SPA):** Área simplificada para o cliente enviar fotos de novos problemas, aprovar orçamentos e ver certificados.
11. **Área de Campo do Funcionário (Mobile PWA):** Checklists, registro de fotos antes/depois, rota por GPS integrada e aceites em campo.
12. **Módulo Financeiro Integrado:** Fluxo de caixa diário, controle de faturamento, faturamento por pix/boleto e projeções de contas a receber das ordens geradas.
`
  },
  {
    id: 3,
    title: 'Perfis de Usuário & Níveis de Acesso',
    category: 'Regras de Acesso',
    markdownContent: `
# Matriz de Perfis e Permissões de Acesso (RBAC)

O CA.RO Maison implementa o controle de acesso baseado em perfis funcionais (Role-Based Access Control):

| Perfil | Escopo de Permissão | Módulos Disponíveis |
| :--- | :--- | :--- |
| **Administrador** | Superusuário. Acesso irrestrito a configurações de sistema e parametrizações fiscais. | Todos os módulos |
| **Diretoria** | Visão estratégica de resultados. Leitura completa de faturamentos, BI, relatórios e dashboards. Sem criação manual de rotinas comerciais. | Dashboard, Relatórios, Auditoria, Financeiro |
| **Gerente** | Controle operacional direto. Aprova orçamentos com descontos maiores, distribui ordens de serviço, escala equipes na agenda. | Dashboard, CRM, Serviços, Orçamentos, O.S, Agenda, Recorrências |
| **Financeiro** | Gestão de faturamento, adimplemento, contas a pagar operacionais, conciliação bancária de PIX e boletos. | Financeiro completo, Emissão de faturas, Relatórios fiscais |
| **Comercial / Atendimento** | Captação inicial. Atendimento ao chat, confecção rápida de orçamentos de serviços e agendamento de visitas técnicas preliminares. | Chat, CRM, Orçamentos, Agenda |
| **Operacional / Técnico** | Usuário de campo. Visualização de sua agenda de serviços diária, checklists de conformidade e inclusão de mídias de campo. | Aplicativo Mobile (Agenda Própria, O.S, Checklists, Fotos) |
| **Cliente Externo (VIP)**| Usuário do portal do cliente. Solicita novos serviços por mensagens ou formulários simples, aprova propostas pendentes e transfere pagamentos. | Portal do Cliente (Meus Agendamentos, Chat, Orçamentos, Pagamentos) |
`
  },
  {
    id: 4,
    title: 'Fluxos de Funcionamento',
    category: 'Regras de Acesso',
    markdownContent: `
# Fluxos de Trabalho Unificados (BPMN)

O ecossistema CA.RO Maison conecta as pontas do backoffice, técnico e cliente através de um fluxo síncrono e integrado:

\`\`\`
[Cliente solicita serviço] -> [Chat/Formulário no Portal] -> [Recepção cria Cliente/Oportunidade CRM]
                                                                        |
[Técnico executa O.S. & Fotos] <- [Sistema gera O.S. e Agenda] <- [Cliente aprova Orçamento via Portal]
       |
[Finalização em campo] -> [Faturamento Financeiro Automático] -> [Motor agenda próxima recorrência]
\`\`\`

### Detalhamento do Fluxo Primário:
1. **Atração:** Cliente entra em contato e é elegantemente cadastrado (CRM).
2. **Avaliação:** Um técnico ou consultor comercial elabora o Orçamento Inicial.
3. **Proposta:** O sistema envia uma proposta requintada via PDF gerado instantaneamente no WhatsApp del cliente com link dinâmico de aprovação.
4. **Fechamento:** O cliente abre o link no seu dispositivo e aprova (Aprovado).
5. **Automação:** Automaticamente, o sistema gera uma **Ordem de Serviço** vinculada e envia uma **Conta a Receber** pendente ao módulo financeiro.
6. **Agendamento:** A O.S. é disposta na Agenda Inteligente para a equipe apropriada, considerando disponibilidade.
7. **Execução:** O técnico de campo recebe a notificação em seu dispositivo móvel, executa a rota, bate as fotos obrigatórias do "Antes", cumpre o checklist do serviço premium, bate as fotos do "Depois", colhe a assinatura digital do cliente e finaliza.
8. **Recorrência:** O sistema detecta a conclusão do serviço (ex: Limpeza de Placa Solar) e, com base na parametrização de 6 meses de recorrência frequente, agenda uma notificação ativa automática no calendário para acompanhamento pós-venda futuro.
`
  },
  {
    id: 5,
    title: 'Estrutura de Telas Web (Admin Portal)',
    category: 'Layout & UI/UX',
    markdownContent: `
# Mockup Estrutural de Telas – Portal Web Administrativo

O portal web administrativo adota uma estrutura de tela única em duas colunas (Sidebar Fina de Navegação + Conteúdo Central Amplo), focando na alta velocidade de carregamento e na fluidez de transições de abas.

### Layout Base:
* **Sidebar Esquerda (240px):**
  - Identificação de marca de luxo (CA.RO MAISON com fonte serifada fina, cor dourada champagne).
  - Listagem de abas com ícones lineares discretos:
    1. Dashboard Executivo
    2. Clientes / CRM
    3. Serviços Disponíveis
    4. Propostas / Orçamentos
    5. Ordens de Serviço (O.S.)
    6. Agenda Inteligente
    7. Chat Online (com sinal indicador de pendências)
    8. Fluxo Financeiro (Contas a Pagar/Receber)
    9. Relatórios & Analytics
  - Rodapé com identificação do perfil logado e botão de troca de fluxo rápida (para testes).
* **Painel Central (Flex-Amplo):**
  - **Header:** Relógio sincronizado UTC, barra de buscas rápida e indicativos de faturamento diário.
  - **Área de Conteúdo Dinâmico:** Exibe os cartões, listas e tabelas refinadas em fundo Off-White ou Grafite Pedra, com fontes confortáveis, bordas levemente suavizadas e botões discretos.
`
  },
  {
    id: 6,
    title: 'Estrutura de Telas Mobile (Funcionário & Cliente)',
    category: 'Layout & UI/UX',
    markdownContent: `
# Mockup Estrutural de Telas – Layouts Mobile

O sistema dispõe de interfaces otimizadas destinadas às resoluções verticais de smartphones para Técnicos e Clientes Finais:

### 1. Área Móvel do Técnico (Estética Dark PWA):
* **Foco:** Praticidade, contraste para uso ao sol e cliques rápidos em botões grandes de 48px.
* **Telas:**
  - **Minha Agenda Diária:** Lista sequencial de visitas ordenadas por proximidade e horários prioritários.
  - **Ficha da Ordem de Serviço:** Dados do cliente, telefone direto por WhatsApp e botão "Abrir Rota por Waze/Google Maps".
  - **Checklist de Inspeção:** Itens de marcar de forma interativa.
  - **Estação de Upload:** Seção para upload de mídias de "Antes" e "Depois de Concluir".
  - **Assinatura Digital:** Painel de toque de tela para assinatura do cliente final pós-inspeção.

### 2. Portal Móvel do Cliente (Estética Light Glamour):
* **Foco:** Conforto, sofisticação, simplicidade extrema e status interativo do serviço.
* **Telas:**
  - **Início / Status Ativo:** Cartão principal flutuante mostrando a próxima visita técnica com avatar do funcionário responsável e horário preciso.
  - **Nova Solicitação:** Assistente com menu de categorias para envio fotográfico do reparo ou higienização necessária.
  - **Meus Orçamentos:** Lista com visualização elegante de PDF e botão destacado "Aprovar Proposta comercial".
  - **Canal de Chat:** Central direta com operador para agilizar dúvidas estruturais e modificações de agendamento.
`
  },
  {
    id: 7,
    title: 'Banco de Dados Sugerido',
    category: 'Infraestrutura de Dados',
    markdownContent: `
# Configuração de Banco de Dados Relacional PostgreSQL

Para o ecossistema corporativo completo de múltiplos serviços e faturamentos reais, o **PostgreSQL** é indicado por garantir transações ACID robustas, conformidade de auditorias financeiras e suporte a geolocalização e buscas textuais de alta performance no CRM.

### Estrutura de Conexões e Relacionamento de Tabelas (ERD):
* **clientes (1) <---> (N) orcamentos:** Um cliente pode ter múltiplos orçamentos arquivados.
* **clientes (1) <---> (N) ordens_servico:** Um cliente sedia múltiplos atendimentos operacionais.
* **orcamentos (1) <---> (N) itens_orcamento (N) <---> (1) servicos:** Tabela pivô de precificação individualizada por orçamento técnico enviado.
* **orcamentos (1) <---> (1) ordens_servico:** Uma proposta contratual aprovada gera uma O.S. direta.
* **clientes (1) <---> (N) contas_receber:** Faturamento direto direcionado ao cliente contratante.
* **clientes (1) <---> (N) mensagens_chat:** Histórico linear de interações vinculadas por perfil ID.
`
  },
  {
    id: 8,
    title: 'Principais Tabelas & Estrutura DDL',
    category: 'Infraestrutura de Dados',
    markdownContent: `
# Esquema de Banco de Dados – Tabelas Críticas em SQL DDL

Abaixo estão detalhados os esquemas relacionais das tabelas chaves para persistência segura:

\`\`\`sql
-- TABELA CLIENTES
CREATE TABLE clientes (
    id VARCHAR(50) PRIMARY KEY,
    nome VARCHAR(150) NOT NULL,
    documento VARCHAR(20) UNIQUE NOT NULL,
    telefone VARCHAR(20),
    whatsapp VARCHAR(20),
    email VARCHAR(100),
    endereco TEXT,
    cidade VARCHAR(100),
    tipo VARCHAR(20) DEFAULT 'Premium', -- VIP, Corporate, Premium
    funcionario_responsavel VARCHAR(100),
    status VARCHAR(20) DEFAULT 'Ativo', -- Ativo, Inativo
    observacoes TEXT,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- TABELA SERVIÇOS
CREATE TABLE servicos (
    id VARCHAR(50) PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    categoria VARCHAR(50) NOT NULL,
    descricao TEXT,
    preco_base DECIMAL(10,2) NOT NULL,
    custo_estimado DECIMAL(10,2) NOT NULL,
    duracao_padrao VARCHAR(20),
    recorrencia_sugerida VARCHAR(50),
    checklist_preset TEXT[], -- Array de verificações obrigatórias
    equipe_responsavel VARCHAR(100),
    materiais_necessarios TEXT,
    observacoes TEXT,
    status VARCHAR(20) DEFAULT 'Ativo'
);

-- TABELA ORÇAMENTOS
CREATE TABLE orcamentos (
    id VARCHAR(50) PRIMARY KEY,
    cliente_id VARCHAR(50) REFERENCES clientes(id),
    desconto DECIMAL(10,2) DEFAULT 0.00,
    subtotal DECIMAL(10,2) NOT NULL,
    total DECIMAL(10,2) NOT NULL,
    data_validade DATE NOT NULL,
    forma_pagamento VARCHAR(50),
    prazo_execucao VARCHAR(50),
    observacoes TEXT,
    status VARCHAR(50) DEFAULT 'Rascunho', -- Rascunho, Enviado, Aprovado, Convertido, etc.
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
\`\`\`
`
  },
  {
    id: 9,
    title: 'Regras de Negócio Críticas',
    category: 'Especificações Técnicas',
    markdownContent: `
# Regras de Negócio Inegociáveis (Core Business Rules)

Estas regras regulam a integridade inteligente do ecossistema de dados do CA.RO Maison:

1. **Aprovação de Orçamento:** Um orçamento com status [Aprovado] pelo cliente no portal deve imediatamente disparar duas ações assíncronas no banco:
   - Gerar uma Ordem de Serviço vinculada com status [Aguardando início].
   - Gerar uma Conta a Receber no Financeiro no valor do orçamento total líquido, com vencimento padrão para D+7 ou data de execução combinada.
2. **Preparo Técnico (Fotos Obrigatórias):** A transição de status de uma O.S. de [Aguardando Início] para [Em Execução] exige anexação obrigatória de no mínimo uma foto de inspeção prévia de antes pelas regras de conformidade. Do mesmo modo, a transição para [Finalizado] exige fotos pós-reparo técnico.
3. **Controle de Recorrência Automática:** Quando uma O.S. recorrente é concluída [Finalizado], o backend deve verificar se o serviço possui recomendação temporal definida (ex: 6 meses). Se sim, deve ser gerado inteligentemente um registro de Recorrência Preventiva e agendada uma tarefa de aviso visual nos calendários no mês anterior ao da data teórica sugerida.
4. **Alerta de Atraso Operacional:** Qualquer O.S. agendada para o dia corrente cuja execução não seja iniciada até 2 horas após a janela combinada deve assumir uma flag visual de Atenção Crítica na Agenda da recepção, disparando lembrete sonoro de logística.
5. **Acesso Segmentado de Inadimplência:** Clientes com contas vencidas a mais de 30 dias mudam temporariamente sua etiqueta de elegibilidade comercial e ficam impedidos de aprovar novos orçamentos automaticamente no Portal até a devida regularização de créditos.
`
  },
  {
    id: 10,
    title: 'Requisitos Funcionais (RF)',
    category: 'Especificações Técnicas',
    markdownContent: `
# Requisitos Funcionais do Sistema

Os Requisitos Funcionais detalham as ações que a plataforma de luxo deve realizar:

* **RF-001:** O sistema deve permitir ao atendente comercial gerenciar cadastros de clientes com marcações de prioridade VIP e segmentações.
* **RF-002:** O sistema deve permitir montar propostas multi-serviços sob medida aplicando taxas de desconto manuais auditadas.
* **RF-003:** O sistema deve simular na tela um PDF estilizado da proposta comercial com logo da marca e botões de compartilhamento direto via Whatsapp.
* **RF-004:** O cliente deve conseguir visualizar e assinar orçamentos comercializados de qualquer navegador sem exigir senha na primeira aprovação rápida.
* **RF-005:** O técnico deve dispor de interface mobile para visualizar o cronograma atualizado de rotas, abrir geolocalizador e assinalar checklists.
* **RF-006:** O sistema de chat deve suportar transferência fluida de histórico entre departamentos (ex: Comercial para Financeiro).
* **RF-007:** O módulo financeiro deve segregar despesas de custos fixos, variáveis, insumos de consumo de campo e faturas operacionais.
* **RF-008:** O sistema de faturamento deve permitir exportação rápida em tabelas para faturamento bancário, excel de balanço e relatórios em PDF.
`
  },
  {
    id: 11,
    title: 'Requisitos Não Funcionais (RNF)',
    category: 'Especificações Técnicas',
    markdownContent: `
# Requisitos Não Funcionais Críticos

Os Requisitos Não Funcionais regulam a estética, as velocidades tecnológicas e a infraestrutura segura:

* **RNF-001 – Estética de Luxo Europeu:** Toda a interface deve apresentar paletas neutras e elegantes (Grafite, Muted Gold, Champagne e Off-White), fontes finas sem serifa espalhadas em design com muito espaço em branco para passar sentimento de leveza, sofisticação e auto-controle corporativo.
* **RNF-002 – Responsividade Fluida:** O sistema deve atingir 100% de usabilidade adaptativa em desktop amplo, tablets comuns horizontais e smartphones modernos verticais.
* **RNF-003 – Tempo de Resposta:** Operações de busca no CRM, carregamento do calendário diário e faturamento de relatórios financeiros devem responder em menos de 1.5 segundos.
* **RNF-004 – LGPD Compliance:** Dados cadastrais do cliente (CPF/CNPJ, endereços e registros fotográficos da residência privada) devem ser gravados de forma isolada, impedindo vazamentos ou consultas por pessoal operacional sem permissão.
* **RNF-005 – Offline Operacional (Cache):** O aplicativo mobile do técnico deve permitir preencher checklists rurais sem internet e enviar as fotos e notas de forma assíncrona ao restabelecer o sinal 4G/5G.
`
  },
  {
    id: 12,
    title: 'Sugestão de Arquitetura de Software',
    category: 'Arquitetura de Sistemas',
    markdownContent: `
# Sugestão de Arquitetura – Clean Architecture & Serverless

A arquitetura moderna sugerida preconiza o desacoplamento de responsabilidades e escalabilidade em nuvem híbrida:

\`\`\`
[ FRONTEND WEB / MOBILE ] (React / SPA / Mobile Apps)
          | (Requisições HTTP RESTful & WebSockets Seguros)
[ GATEWAY DE ENTRADA ] (Nginx / Cloudflare CDN de Cache de Mídias)
          |
[ BACKEND API GATEWAY ] (Microservices ou Monólito Modular NestJS)
    +-----+-----+-----+
    |     |     |     |
  [CRM] [Fin] [OS/Sch] [Chat Engine] ---> [AWS S3 Bucket / Firebase Cloud Storage]
    +-----+-----+-----+
          | (Mapeamento de Repositório do Banco via Drizzle ORM)
[ DATABASE RELACIONAL ] (PostgreSQL Gerenciado Cloud SQL)
\`\`\`

### Decisões de Arquitetura:
1. **Frontend Desacoplado:** O cliente web e mobile consomem a mesma API corporativa unificada, facilitando atualizações.
2. **Comunicação em Tempo Real:** Conexão contínua por WebSockets ou Servidores de Eventos Ativos para manter o chat instantâneo na central de monitoramento.
3. **Escaneamento Automatizado de PDF:** Geração de propostas comerciais assíncronas através de funções serverless rápidas dedicadas de renderização (ex: AWS Lambda rodando Puppeteer).
`
  },
  {
    id: 13,
    title: 'Tecnologias Recomendadas (Tech Stack)',
    category: 'Arquitetura de Sistemas',
    markdownContent: `
# Pilha de Tecnologias Recomendada (Tech Stack)

Uma escolha robusta e escalável de bibliotecas e prestadores de infraestrutura para produção real:

* **Frontend Web:** Next.js 14+ com React 18/19, utilizando Tailwind CSS para design micro-responsivo e motion (framer-motion) para micro-animações nas telas e menus.
* **Mobile Aplicativo:** React Native (com Expo) ou Flutter, permitindo compartilhar lógica e agilizando desenvolvimento multiplataforma (Android e iOS) em uma única codebase.
* **Backend de Negócios:** NestJS (Node.js/TypeScript) ou Django (Python) se houver forte necessidade de motores analíticos integrados.
* **Persistência de SQL:** Banco PostgreSQL hospedado na nuvem (Amazon RDS ou Google Cloud SQL) para governança e segurança refinada.
* **Armazenamento de Arquivos:** Amazon S3 ou Google Cloud Storage para salvar os laudos de serviços, contratos assinados e imagens de inspeção de antes e depois.
* **Gestão de Filas:** BullMQ com Redis para gerenciar processamento assíncrono de orçamentos e agendamento de e-mails em lote.
* **Disparador de WhatsApp:** API oficial do WhatsApp Business Cloud API para envio automatizado de propostas comerciais no telefone dos clientes.
`
  },
  {
    id: 14,
    title: 'Design System Premium',
    category: 'Estética & Identidade',
    markdownContent: `
# Guia Visual – Design System CA.RO Maison

A identidade visual transmite confiança aristocrática através de contrastes refinados, tipografia geometricamente equilibrada e suavidade nas micro-animações corporativas:

### Paleta de Cores e Tokens CSS:
* **Preto Grafite (Charcoal):** '#121212' ou '#1A1A1A' – Cor principal de fundos luxuosos e contrastes máximos.
* **Off-White Puro:** '#FBFBFA' – Cor principal de fundos leves e arejados. Passa limpeza extrema.
* **Stone Gray (Cinza Pedra):** '#7C7873' ou '#E1DED9' – Cores de suporte para separadores de abas, descrições secundárias e bordas sutis.
* **Champagne Muted (Ouro Suave):** '#D4AF37' ou '#E8D9BD' – Destaques em botões de ação prioritários, marca e títulos de impacto.
* **Oliva Escuro (Forest Shadow):** '#2C3E25' – Sinalizações de orçamentos aprovados ou faturamentos creditados.

### Tipografia Associada:
* **Títulos Nobres (Display):** Space Grotesk ou Outfit para elegância corporativa contemporânea, com margens folgadas e espaçamento de letras estendido (letter-spacing: 0.05em).
* **Texto de Leitura (Body):** Inter ou SF Pro Display garantindo legibilidade máxima e conforto em painéis técnicos.
* **Código/Dados de Auditoria (Data):** JetBrains Mono ou Fira Code para números, tabelas financeiras e códigos de identificação.
`
  },
  {
    id: 15,
    title: 'Roadmap de Desenvolvimento (Fases)',
    category: 'Gestão de Projetos',
    markdownContent: `
# Cronograma de Lançamento por Fases de Maturidade

Plano estratégico de 20 semanas para implantação completa do ecossistema CA.RO Maison:

\`\`\`
[ Fase 1: Arquitetura & Base ] (Semanas 1-4) --> Modelagem de dados, Infraestrutura e CRM
                                                            |
[ Fase 2: Comercial & Orçamentos ] (Semanas 5-8) --> Gerador de Proposta, Conversor e PDF
                                                            |
[ Fase 3: Operação & Mobile ] (Semanas 9-12) --> Agenda Inteligente, App PWA de campo, Checklists
                                                            |
[ Fase 4: Financeiro & Gateway ] (Semanas 13-16) --> Fluxo de caixa, Faturas automatizadas, Boleto/PIX
                                                            |
[ Fase 5: QA, Segurança & Lançamento ] (Semanas 17-20) --> Auditoria de LGPD, Ajustes Finos e Go-Live
\`\`\`

### Marcos Críticos de Força:
* **Semana 4:** Todo o core administrativo de clientes e catálogo de serviços finalizado.
* **Semana 8:** Envio automatizado de orçamentos pelo WhatsApp funcionando.
* **Semana 12:** Técnicos operando checklists de campo de forma integrada e sem atrasos de rota.
* **Semana 16:** Conciliação bancária de contas a receber e contas a pagar sincronizados.
* **Semana 20:** Entrada em produção do sistema com compliance total LGPD e segurança militar de dados.
`
  },
  {
    id: 16,
    title: 'MVP Inicial do Sistema',
    category: 'Gestão de Projetos',
    markdownContent: `
# Escopo Funcional do MVP Inicial (Mínimo Produto Viável)

O MVP inicial foca no fluxo crítico onde reside o maior gargalo e ganho de receita de uma prestadora de múltiplos serviços: **a agilidade comercial entre o orçamento, a aprovação de serviço e a execução operacional informada.**

### Core do MVP:
1. **Cadastro CRM Central:** Fichas limpas de clientes Premium/VIP.
2. **Painel de Serviços:** Edição de pacotes de serviços (ex: Limpeza Solar, Polimento náutico).
3. **Editor e Conversor de Orçamentos:** Adicionar itens de serviço na tela, aplicar um desconto, visualizar a versão comercial para impressão e enviar.
4. **Geração Automática de O.S.:** Função de aprovação no portal gerando a O.S na agenda de forma instantânea.
5. **Calendário Diário Técnico:** Visão macro da gerência e visão mobile do técnico para ver seu rumo e checklists.
6. **Contas a Receber Sincronizadas:** Visualizar o fluxo financeiro alimentado diretamente pelos agendamentos.
`
  },
  {
    id: 17,
    title: 'Funcionalidades de Evolução Futura',
    category: 'Gestão de Projetos',
    markdownContent: `
# Visão Futura – Mapeamento de Oportunidades Complementares

Após consolidar a operação crítica do MVP, estas funcionalidades alavancarão a liderança tecnológica da empresa:

* **Roteamento Inteligente Geográfico (IA de GPS):** O sistema deve reordenar automaticamente a agenda diária de todos os técnicos operacionais com base no trânsito urbano em tempo real e na geolocalização exata, reduzindo custos de combustível e tempo em até 30%.
* **Reconhecimento Computacional de Imagem (IA Checklists):** Uma inteligência artificial integrada analisará as fotos pré-reparo de placas solares enviadas pelo técnico, validando se o angulo de limpeza e a assepsia do vidro estão eficientes de acordo com o padrão Maison.
* **Dashboard Preditivo de Caixa (BI / Machine Learning):** Análise preditiva do fluxo de caixa e inadimplência sugerindo gatilhos comerciais para recuperação ativa de clientes antes mesmo das datas finais de vencimento ordinárias dos contratos recorrentes.
* **Assinatura Contratual Tokenizada (Contratos na Blockchain):** Integração com cartórios digitais para autenticação jurídica instantânea de grandes propostas corporativas de manutenção residencial anual.
`
  },
  {
    id: 18,
    title: 'Prompt para Gerar Telas UI/UX',
    category: 'Modelos de Engenharia',
    markdownContent: `
# Prompt de Engenharia para Geração de Telas UI/UX Revestidas

Use este prompt contextualizado para obter telas de design sofisticado de qualquer robô de inteligência artificial de imagens (por exemplo, Imagen, Midjourney ou DALL-E):

\`\`\`text
High-fidelity modern dashboard UI screen interface mockup for a luxury European service management system called "CA.RO Maison". 
The design must feature a refined Dark and Elegant European boutique aesthetic, using a colors palette of Rich Graphite, Muted Venetian Gold, Champagne Sand, Stone Gray, and pristine airy Off-White highlights. 
The layout should use generous negative space, sophisticated minimal sans-serif typography, clean thin linear icons, and elegant glassmorphism material cards. 
No clutter, no tech jargon larping. Professional executives view, showing monthly revenue cards, active custom orders, client CRM lists with profile pictures, and active luxury calendar schedules. 
Beautiful premium corporate software product view, sharp details, polished aesthetic.
\`\`\`
`
  },
  {
    id: 19,
    title: 'Prompt para Código Inicial',
    category: 'Modelos de Engenharia',
    markdownContent: `
# Prompt de Geração de Código Inicial para Desenvolvedores

Inicie a codificação do frontend de alto nível do sistema injetando este prompt completo em um engenheiro de software de inteligência artificial (como Gemini 1.5/2.0):

\`\`\`text
Desenvolva a estrutura de componentes iniciais em React, TypeScript e Tailwind CSS para a página de criação de orçamentos e conversão em O.S. do sistema "CA.RO Maison". 
O layout deve seguir a paleta de cores de luxo europeu corporativo (Grafite escuro #121212 como back, letras Off-White, bordas finas com tom pedra, botões chamando atenção em Muted Gold #D4AF37). 
Crie as variáveis de estado para gerenciar o cliente selecionado, a lista de serviços que o atendente vai adicionando com quantidade e preço dinâmico, o desconto corporativo editável e o totalizador. 
Inclua o botão de ação principal "Gerar PDF Premium" e "Aprovar Proposta" que, quando ativados, simulam a impressão luxuosa e acionam o objeto de estado da Ordem de Serviço associada com checklist. 
Garante que todos os dados fiquem tipados com segurança em TypeScript, utilizando código limpo e modular.
\`\`\`
`
  },
  {
    id: 20,
    title: 'Prompt para Geração de Banco de Dados',
    category: 'Modelos de Engenharia',
    markdownContent: `
# Prompt para Geração de Estruturas Universais SQL DDL

Injete o prompt abaixo em seu LLM técnico de preferência para renderizar tabelas relacionais em qualquer banco do mercado compatível com PostgreSQL ou SQL Server:

\`\`\`text
Gere o script SQL DDL de criação de tabelas relacional para o sistema "CA.RO Maison Premium Service Platform". 
A estrutura do script deve incluir as tabelas: "clientes" (id, nome completo, documento CPF/CNPJ, telefones, whatsapp, email de fatura, endereço residencial completo, nível de acesso VIP/Corporate, funcionario comercial responsável, observações e status ativo); "servicos" (id, nome técnico, com categoria estrutural, descrição literária rica, preço de tabela base, custos brutos estimados de insumos, equipe líder de campo, checklist obrigatório de conformidade salvo como array e status); "orcamentos" (id de controle, cliente_id estrangeiro, subtotal fatura, desconto manual, totalizadores líquidos, prazo de validade comercial, forma de pagamento preferencial, notas comerciais de rodapé, status atual e data de criação); "ordens_servico" (id, orcamento_id estrangeiro, cliente_id estrangeiro, servico_id, equipe designada, data de agendamento de execução e janela de horário, checklist interativo com statuses checked/unchecked e campo final para assinatura). 
Adicione chaves secundárias, restrições UNIQUE de documentos e logs de TIMESTAMP de auditoria.
\`\`\`
`
  }
];
