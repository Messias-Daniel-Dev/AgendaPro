# Product Requirements Document (PRD) - AgendaPro

## 1. Visão Geral e Diretriz de Produto
**AgendaPro** é um SaaS de gestão de agendamentos focado em alta conversão e na redução de *no-shows* para prestadores de serviço. 

**Diretriz Comercial:** O MVP precisa parecer simples por fora e útil por dentro. O ganho comercial está em vender: menos bagunça, menos perda de horário, mais profissionalismo, visão clara do dia e um processo de agendamento sem WhatsApp manual. O objetivo não é transformar o AgendaPro em uma plataforma gigante logo de início, mas sim entregar um produto central que resolva a dor principal e seja fácil de demonstrar para os primeiros clientes.

---

## 2. Entidades Mínimas (Modelo de Dados)
O banco de dados (Supabase) deve focar estritamente nas entidades necessárias para o fluxo principal funcionar, evitando excessos:

1. **business**
   - `id`, `name`, `public_slug`, `interval_minutes`, `schedule_json`
2. **service**
   - `id`, `business_id`, `name`, `duration_minutes`, `price`
3. **client**
   - `id`, `business_id`, `name`, `phone`, `email` (opcional)
4. **appointment**
   - `id`, `business_id`, `client_id`, `service_id`, `date`, `start_time`, `end_time`, `status`, `notes` (opcional)

---

## 3. Arquitetura e Estado (Zustand)
Manter o projeto simples e **evitar overengineering**. Separar claramente os domínios de responsabilidade:
- **Autenticação:** Proteção de rotas e sessão.
- **Painel Interno:** Telas administrativas do proprietário.
- **Agendamento Público:** Fluxo focado em conversão para o cliente final.
- **Camada de Serviços (Supabase):** Isolamento de chamadas ao banco.
- **Stores de Estado (Zustand):** Boa separação sem fragmentar excessivamente no início. Usar as stores:
  - `auth`
  - `business`
  - `services`
  - `appointments`

---

## 4. Ordem de Construção das Telas
A sequência de desenvolvimento deve obrigatoriamente seguir a lógica operacional e não a estética:
1. **Autenticação do dono:** login e estrutura básica protegida.
2. **Onboarding/configuração inicial:** nome do negócio, slug, horário semanal, intervalo e cadastro do primeiro serviço.
3. **Painel diário:** lista de atendimentos do dia, contadores básicos e ação de atualização de status.
4. **Gestão de serviços:** criar, editar, excluir serviço.
5. **Página pública `/agendar/:slug`:** exibir negócio, listar serviços, escolher data, gerar slots reais de horário, coletar nome/telefone e confirmar.
6. **Visão semanal:** construir somente após a visão diária estar completamente estável.
7. **Configurações avançadas:** integrações e alertas só devem ser adicionados depois que o fluxo 1 ao 5 funcionar com perfeição.

---

## 5. Critérios de Aceite da Primeira Entrega
A primeira entrega só é considerada um sucesso (MVP viável) se cumprir os seguintes pontos na prática:
- [ ] O dono consegue criar o negócio.
- [ ] O dono consegue cadastrar ao menos um serviço.
- [ ] O dono consegue definir sua agenda semanal.
- [ ] O cliente consegue acessar o link público (slug).
- [ ] O cliente consegue ver horários disponíveis reais (lógica de gaps funcionando).
- [ ] O cliente consegue realizar um agendamento.
- [ ] O agendamento aparece imediatamente no painel do dono.
- [ ] O dono consegue mudar o status do atendimento (confirmado, concluído, etc).
- [ ] O layout funciona perfeitamente em telas *mobile* e *desktop*.
- [ ] Não existem conflitos óbvios de agendamentos no mesmo horário (slot duplo).
- [ ] O sistema roda integrado consumindo e salvando dados reais no Supabase.

---

## 6. Project Requirement Prompt (Para Agentes de IA)

Copie e cole o prompt abaixo em uma nova sessão de IA para garantir a construção metódica do sistema.

```text
Você é um Engenheiro de Software Full-Stack Sênior encarregado de desenvolver o MVP do "AgendaPro", um sistema SaaS B2B de agendamentos.

DIRETRIZ PRINCIPAL: Mantenha o projeto simples, sem overengineering. O MVP deve parecer simples, profissional e extremamente útil. A dor principal a ser resolvida é: "acabar com a bagunça do agendamento manual no WhatsApp e trazer visão clara do dia". Não crie funcionalidades complexas fora do escopo principal neste momento.

STACK OBRIGATÓRIA:
- React.js, TypeScript, Vite.
- TailwindCSS (Design clean, bordas suaves, usabilidade direta).
- Zustand para estado.
- Supabase para Backend/DB.

1. ARQUITETURA E ESTADO (ZUSTAND)
Separe claramente: autenticação, painel interno, agendamento público e camada Supabase.
Crie as stores Zustand limitando-se a: `auth`, `business`, `services`, `appointments`.

2. ENTIDADES MÍNIMAS (Supabase Schema)
- business: id, name, public_slug, interval_minutes, schedule_json
- service: id, business_id, name, duration_minutes, price
- client: id, business_id, name, phone, email (opcional)
- appointment: id, business_id, client_id, service_id, date, start_time, end_time, status, notes (opcional)

3. ORDEM ESTRITA DE CONSTRUÇÃO DAS TELAS
Você deve implementar e validar o código seguindo ESTA ordem operacional:
1) Autenticação do dono (login, estrutura protegida).
2) Onboarding inicial (nome, slug, horário semanal, intervalo, primeiro serviço).
3) Painel diário (lista de atendimentos de hoje, contadores, troca de status).
4) Gestão de serviços (CRUD).
5) Página pública de agendamento (/agendar/:slug) com geração de slots livres, sem conflito de horários. Coleta de nome e telefone.
6) Visão semanal (dashboard secundário).
7) Configurações avançadas.

4. CRITÉRIOS DE ACEITE
O código que você gerar precisa passar neste crivo: O dono cria o negócio, configura agenda e serviço -> O cliente acessa via mobile/desktop -> Vê apenas slots livres reais -> Agenda -> O dono vê no painel -> Dono muda o status. Tudo isso salvando via cliente Supabase (usando dados reais, não apenas mocks em memória se possível).

Inicie seu trabalho planejando e executando a Etapa 1 e Etapa 2. Aguarde minha confirmação para avançar para as telas seguintes.
```
