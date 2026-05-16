# Roadmap de Desenvolvimento SaaS - AgendaPro

Este documento organiza a evolução do AgendaPro de um MVP para um SaaS de alto nível, focando em robustez operacional, financeira e de UX.

---

## ✅ Fases Concluídas (MVP)
- [x] **Fase 0: Infraestrutura e Supabase** (Tabelas, RLS, Configurações Base)
- [x] **Fase 1: Autenticação do Dono** (Login/Registro e Rotas Protegidas)
- [x] **Fase 2: Onboarding** (Criação de Negócio, Horários e Serviços Iniciais)
- [x] **Fase 3: Painel Diário** (Lista cronológica, Status, Visualização de Agendamentos)
- [x] **Fase 4: Gestão de Serviços** (Painel de configurações, Adicionar, Editar e Remover Serviços)
- [x] **Fase 5: Booking Público** (Motor de horários, cálculo de intervalos e persistência no banco)
- [x] **Fase 6: Visão de Calendário** (Integração FullCalendar, Detalhes de Agendamento)

---

## 📈 Etapa 7: Suite de Controle Financeiro e Métricas
Transformar o Dashboard simples em um verdadeiro hub de inteligência de negócios.

- [x] **Tarefa 7.1: KPIs Financeiros e Desempenho**
  - Implementar cálculo de faturamento (diário, semanal, mensal) baseado nos serviços `concluidos`.
  - Exibir Ticket Médio e Taxa de Comparecimento/Cancelamento.
- [x] **Tarefa 7.2: Gráficos de Projeção**
  - Visualizar receitas futuras baseadas nos agendamentos `confirmados` e `agendados`.
- [x] **Tarefa 7.3: Métricas de Lealdade do Cliente (CRM Básico)**
  - Contabilizar histórico por cliente (total gasto, número de visitas).

---

## 🤖 Etapa 8: Automação e Comunicação (WhatsApp)
Reduzir *no-shows* através de comunicações automatizadas via webhook.

- [ ] **Tarefa 8.1: Motor de Disparo via Webhook**
  - Conectar os gatilhos de mudança de status (`agendado`, `confirmado`, `cancelado`) para disparar eventos (HTTP POST) para a URL configurada (ex: n8n, Zapier).
- [ ] **Tarefa 8.2: Variáveis e Templates (Finance Hub Porting)**
  - Implementar interface visual para o dono configurar as mensagens, permitindo o uso de variáveis estruturadas (`{nome_cliente}`, `{data_hora}`, `{nome_servico}`).
  - Criar um painel de preview das mensagens simulando como o cliente final verá no WhatsApp.

---

## 🗓 Etapa 9: Sincronização Bidirecional Google Calendar
Garantir gestão unificada da agenda pessoal e profissional.

- [ ] **Tarefa 9.1: Fluxo OAuth**
  - Implementar autorização na aba de Configurações para conectar a conta Google.
- [ ] **Tarefa 9.2: Bloqueio de Conflitos (Google -> AgendaPro)**
  - Ajustar o `calculateAvailableSlots` para subtrair eventos do Google Calendar do slot diário.
- [ ] **Tarefa 9.3: Push de Eventos (AgendaPro -> Google)**
  - Cadastrar novos agendamentos criados pelo cliente automaticamente na Google Agenda conectada do dono.

---

## 💎 Etapa 10: Excelência Visual e UX (Premium Clean Design)
Levar a interface estética para nível de SaaS premium.

- [ ] **Tarefa 10.1: Transição de Design (Light/Clean)**
  - Refinar variáveis CSS (index.css) para paletas leves, usando hierarquia visual com sombras, *glassmorphism* leve e bordas sutis.
- [ ] **Tarefa 10.2: Micro-interações e Responsividade**
  - Adicionar animações suaves nas transições de modal e cards.
  - Otimizar densidade de dados para Mobile e Desktop no Dashboard e Settings.
- [ ] **Tarefa 10.3: Ferramentas de UX Avançadas**
  - Implementar botões de "Privacy Mode" (ocultar faturamento).

---

## 🚀 Etapa 11: Finalização e Deploy
- [ ] **Tarefa 11.1: Testes End-to-End** (Agendamento, Confirmação, e Cancelamento)
- [ ] **Tarefa 11.2: Revisão de Políticas de Segurança (RLS do Supabase)**
- [ ] **Tarefa 11.3: Deploy em Produção (Vercel)**
