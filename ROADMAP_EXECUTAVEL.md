# Roadmap Executavel - AgendaPro

## Objetivo
Este documento transforma o diagnostico tecnico do projeto em um roadmap executavel, priorizando primeiro a base estrutural do produto. A ordem de trabalho proposta e:

1. Confiabilidade
2. Seguranca
3. Observabilidade
4. Consistencia arquitetural
5. Integracoes e funcionalidades comerciais

## Principios De Execucao
- Nao iniciar features "visiveis" antes de estabilizar build, schema, auth, testes e monitoramento.
- Toda entrega deve sair com testes, observabilidade minima e criterios de rollback.
- Toda mudanca de banco deve ser versionada em migration e revisada com foco em RLS, indices e impacto operacional.
- Toda feature nova deve ser protegida por feature flag quando houver risco de regressao.
- Nenhum fluxo de producao deve depender de fallbacks demo.

## Estado Atual Resumido
- `build` quebrado por erro em `src/pages/DashboardHome.tsx`.
- `lint` com erros estruturais em stores, componentes e paginas.
- Schema divergente entre `supabase-schema.sql` e `supabase-minimal-schema.sql`.
- RLS antiga excessivamente aberta.
- Fallbacks demo ativos no fluxo principal.
- Ausencia de testes automatizados e pipeline de CI.
- Integracoes Google Calendar e WhatsApp parcialmente simuladas.
- Modelo de estado inconsistente entre `business.services` e `services` da store.

## Macrocronograma
| Fase | Nome | Duracao estimada | Objetivo principal |
|---|---|---:|---|
| 0 | Estabilizacao | 1 semana | Restaurar saude minima do projeto |
| 1 | Fundacao Tecnica | 2 semanas | Corrigir arquitetura, schema, auth e qualidade |
| 2 | Nucleo Confiavel | 2 semanas | Blindar agendamento, concorrencia e sincronizacao interna |
| 3 | Observabilidade | 1 semana | Instrumentar erros, eventos e saude operacional |
| 4 | Integracoes Estruturais | 2 semanas | Entregar Google Calendar e WhatsApp com backend seguro |
| 5 | Valor De Produto | 2 semanas | Evoluir autoatendimento, analytics e rollout controlado |

## Fase 0 - Estabilizacao Imediata
### Objetivo
Colocar o projeto em estado "compilavel, testavel e auditavel".

### Epico E0.1 - Restaurar Build e Lint
**Historia de usuario**
Como equipe de desenvolvimento, queremos que o projeto compile e passe nas validacoes basicas para podermos evoluir sem acumular regressao invisivel.

**Tarefas tecnicas**
- Corrigir erro de sintaxe em `src/pages/DashboardHome.tsx`.
- Resolver erros do `eslint` em `stores`, `Toast`, `Settings`, `PublicBooking` e arquivos auxiliares.
- Eliminar `any` evitaveis e imports nao usados.
- Padronizar hooks com dependencias corretas ou encapsular callbacks com `useCallback`.
- Criar script `typecheck`.

**Criterios de aceite**
- `npm run build` executa com sucesso.
- `npm run lint` executa sem erros.
- Novo script `npm run typecheck` executa com sucesso.

### Epico E0.2 - Higienizacao De Ambiente
**Historia de usuario**
Como responsavel tecnico, quero separar configuracoes de ambiente e remover artefatos inseguros para evitar vazamento de credenciais e comportamento imprevisivel.

**Tarefas tecnicas**
- Remover credenciais e URLs reais de scripts versionados.
- Revisar `.env.example` com todas as variaveis necessarias.
- Classificar scripts utilitarios por ambiente: `dev`, `migration`, `diagnostic`, `manual`.
- Documentar como subir o projeto localmente.

**Criterios de aceite**
- Nenhuma credencial sensivel fica hardcoded no repositorio.
- `.env.example` cobre frontend, Supabase, observabilidade e integracoes.

## Fase 1 - Fundacao Tecnica
### Objetivo
Eliminar as principais dividas tecnicas que comprometem seguranca, previsibilidade e manutencao.

### Epico E1.1 - Refatoracao Da Arquitetura Frontend
**Historia de usuario**
Como desenvolvedor, quero uma arquitetura de estado consistente para reduzir bugs e acelerar manutencao.

**Tarefas tecnicas**
- Separar stores por dominio: `auth`, `business`, `services`, `appointments`, `ui`.
- Definir um contrato claro entre entidade `Business` e lista de `services`.
- Remover ambiguidade entre `business.services` e `services` em store global.
- Criar camada `repositories` ou `services/api` para encapsular Supabase.
- Normalizar adaptadores `snake_case -> camelCase`.
- Criar tipos unificados para DTOs, entidades e payloads de formulario.

**Criticidade**
- Alta

**Dependencias**
- Fase 0 concluida.

**Criterios de aceite**
- Cada store tem responsabilidade unica.
- Nenhuma pagina depende de shape inconsistente de dados.
- Chamadas ao Supabase nao ficam espalhadas sem padrao.

### Epico E1.2 - Consolidacao Do Schema Supabase
**Historia de usuario**
Como time tecnico, queremos uma unica fonte de verdade do schema para evitar divergencias entre codigo, migrations e banco real.

**Tarefas tecnicas**
- Escolher `supabase-minimal-schema.sql` como base conceitual e migrar o restante para migrations oficiais.
- Revisar tipos de IDs para consistencia entre tabelas.
- Padronizar nomes de colunas (`schedule_json`, `webhook_url`, `msg_confirmation`, etc.).
- Criar pasta de migrations versionadas.
- Adicionar indices para consultas criticas:
  - `appointments(business_id, date)`
  - `appointments(business_id, client_id)`
  - `services(business_id)`
  - `clients(business_id, phone)`
  - `businesses(public_slug)`
- Validar exposicao de tabelas a Data API segundo o comportamento atual do Supabase.

**Criterios de aceite**
- Existe um unico fluxo oficial para aplicar schema.
- Tabelas e colunas usadas pelo frontend batem com o banco.
- Schema documentado e reproduzivel.

### Epico E1.3 - Endurecimento De Auth e RLS
**Historia de usuario**
Como dono do negocio, quero que apenas meus dados sejam acessiveis por mim e que o fluxo publico exponha somente o necessario.

**Tarefas tecnicas**
- Revisar a tabela `owners` para alinhar com `auth.users`.
- Remover politicas MVP abertas.
- Definir politicas separadas para:
  - dono autenticado
  - leitura publica de negocio/servicos por slug
  - criacao publica de cliente/agendamento
- Garantir que updates de appointments possuam politicas `SELECT` + `UPDATE`.
- Revisar grants para `anon` e `authenticated` nas tabelas expostas.
- Documentar matriz de acesso por papel e operacao.

**Criterios de aceite**
- Usuario autenticado so acessa recursos do proprio negocio.
- Fluxo publico continua funcional sem abrir acesso desnecessario.
- Politicas RLS sao testadas em ambiente de staging.

### Epico E1.4 - Remocao De Fallbacks Demo Do Fluxo Principal
**Historia de usuario**
Como gestor do produto, quero separar claramente demo e producao para que falhas reais nao sejam mascaradas.

**Tarefas tecnicas**
- Remover sessao forcada e dados demo automativos das stores principais.
- Se necessario, isolar modo demo por feature flag ou build flag explicita.
- Ajustar fluxos de erro e tela vazia para ausencia de dados reais.
- Criar massa de testes/staging separada do app.

**Criterios de aceite**
- Producoes e stagings reais nao usam fallback silencioso.
- Modo demo, se existir, e explicitamente ativado.

### Epico E1.5 - Fundacao De Qualidade
**Historia de usuario**
Como equipe de engenharia, queremos validacoes automaticas para impedir regressao em `main`.

**Tarefas tecnicas**
- Adicionar `Vitest` e `Testing Library`.
- Adicionar `Playwright` para fluxos criticos.
- Configurar `husky` e `lint-staged`.
- Criar pipeline CI com:
  - install
  - lint
  - typecheck
  - unit tests
  - build
- Definir padrao de cobertura inicial.

**Criterios de aceite**
- PR nao pode ser mergeado com pipeline vermelha.
- Projeto possui estrutura de testes inicial.

## Fase 2 - Nucleo Confiavel
### Objetivo
Tornar o coracao do produto confiavel: criacao de agendamento, atualizacao de agenda e sincronizacao interna.

### Epico E2.1 - Motor De Agendamento Server-Side
**Historia de usuario**
Como cliente final, quero que o horario reservado seja realmente meu, sem risco de conflito por concorrencia.

**Tarefas tecnicas**
- Mover validacao final de slot para o servidor usando RPC ou Edge Function.
- Criar operacao atomica `create_appointment_safe`.
- Implementar verificacao de conflito no banco por `business_id`, `date`, `start_time`, `end_time`.
- Estudar uso de `tsrange` ou validacao SQL equivalente.
- Implementar idempotencia de criacao para evitar duplo submit.
- Ajustar o frontend para exibir conflito de forma amigavel.

**Criterios de aceite**
- Dois clientes simultaneos nao conseguem reservar o mesmo horario.
- Agendamento e persistido apenas quando validado no servidor.

### Epico E2.2 - Realtime Operacional
**Historia de usuario**
Como dono do negocio, quero ver novos agendamentos sem precisar recarregar a tela.

**Tarefas tecnicas**
- Assinar `appointments` via Supabase Realtime.
- Atualizar dashboard, calendario e lista de agendamentos incrementalmente.
- Implementar cleanup das subscriptions.
- Registrar falhas de reconexao.

**Criterios de aceite**
- Novo agendamento aparece no painel em ate 5 segundos.
- Nao ha duplicacao de eventos em reconexao.

### Epico E2.3 - Fluxo Publico Resiliente
**Historia de usuario**
Como cliente final, quero um fluxo claro e confiavel mesmo quando ocorrerem erros de rede ou indisponibilidade.

**Tarefas tecnicas**
- Melhorar estados de loading, empty, retry e erro.
- Impedir multiplos submits no formulario.
- Validar telefone e email com esquema centralizado.
- Persistir sessao publica do cliente com estrategia segura.
- Revisar regra de cancelamento e evoluir para remarcacao.

**Criterios de aceite**
- Fluxo publico nao falha silenciosamente.
- Usuario entende o que aconteceu em casos de erro.

## Fase 3 - Observabilidade
### Objetivo
Permitir diagnostico rapido, medicao de impacto e suporte operacional.

### Epico E3.1 - Telemetria E Erros
**Historia de usuario**
Como time operacional, queremos saber quando o sistema falha e em qual fluxo ocorreu o problema.

**Tarefas tecnicas**
- Integrar Sentry no frontend.
- Instrumentar Edge Functions.
- Criar `error boundary` global.
- Padronizar logs estruturados.
- Definir codigos de erro do dominio.

**Criterios de aceite**
- Erros criticos sao rastreaveis por ambiente, usuario e fluxo.

### Epico E3.2 - Eventos De Produto
**Historia de usuario**
Como produto e negocio, queremos medir conversao e uso das funcionalidades principais.

**Tarefas tecnicas**
- Integrar PostHog ou ferramenta equivalente.
- Instrumentar eventos:
  - conta criada
  - negocio criado
  - servico criado
  - agendamento iniciado
  - agendamento concluido
  - agendamento cancelado
  - integracao Google conectada
  - automacao WhatsApp configurada
- Criar painel inicial de metricas.

**Criterios de aceite**
- Eventos principais podem ser consultados por ambiente e periodo.

### Epico E3.3 - Auditoria Operacional
**Historia de usuario**
Como suporte tecnico, quero ter historico de mudancas criticas para investigar incidentes e comportamento inesperado.

**Tarefas tecnicas**
- Criar tabela `audit_events` para operacoes sensiveis.
- Registrar mudancas de status, configuracoes e integracoes.
- Adicionar correlacao entre usuario, entidade e timestamp.

**Criterios de aceite**
- Mudancas criticas sao auditaveis.

## Fase 4 - Integracoes Estruturais
### Objetivo
Entregar integracoes com arquitetura segura e operacional, sem gambiarra de frontend.

### Epico E4.1 - Google Calendar Real
**Historia de usuario**
Como dono do negocio, quero que compromissos pessoais e profissionais bloqueiem automaticamente meus horarios disponiveis.

**Tarefas tecnicas**
- Implementar OAuth 2.0 com acesso offline.
- Criar Edge Function para callback e troca de token.
- Armazenar `refresh_token` com seguranca.
- Criar endpoint de `freeBusy`.
- Integrar busy blocks ao calculo de slots.
- Sincronizar criacao e cancelamento de eventos do AgendaPro para o Google.
- Registrar logs de sincronizacao e erros.

**Criterios de aceite**
- Horarios ocupados no Google somem da agenda publica.
- Novos agendamentos podem ser refletidos no Google quando habilitado.

### Epico E4.2 - WhatsApp Seguro E Auditavel
**Historia de usuario**
Como dono do negocio, quero automatizar confirmacoes e lembretes sem depender do navegador do usuario final.

**Tarefas tecnicas**
- Remover disparo de webhook diretamente do cliente para fluxos sensiveis.
- Criar Edge Function ou fila de notificacao.
- Persistir jobs e historico de entrega.
- Adicionar retries e estado final de falha.
- Versionar templates e placeholders.
- Permitir preview no painel.

**Criterios de aceite**
- Envio de mensagens nao depende do browser do cliente final.
- Existe historico basico de tentativas e falhas.

## Fase 5 - Valor De Produto
### Objetivo
Adicionar valor comercial sobre fundacao confiavel.

### Epico E5.1 - Autoatendimento Do Cliente
**Historia de usuario**
Como cliente final, quero consultar, cancelar e remarcar meus horarios de forma simples.

**Tarefas tecnicas**
- Criar token publico de gerenciamento.
- Habilitar cancelamento com regra de janela configuravel.
- Habilitar remarcacao com nova validacao server-side.
- Ajustar UX de "Meus agendamentos".

**Criterios de aceite**
- Cliente consegue gerenciar o proprio agendamento sem contato manual.

### Epico E5.2 - Analytics Confiaveis
**Historia de usuario**
Como dono do negocio, quero metricas confiaveis para acompanhar receita, ocupacao e comparecimento.

**Tarefas tecnicas**
- Revisar calculos de faturamento e projecao.
- Criar agregacoes por periodo.
- Adicionar filtros por servico e status.
- Validar regra de receita realizada vs projetada.

**Criterios de aceite**
- KPIs refletem dados reais do banco sem inconsistencias visiveis.

### Epico E5.3 - Rollout E Preparacao Para Escala
**Historia de usuario**
Como responsavel pela entrega, quero publicar com risco controlado e capacidade de resposta rapida.

**Tarefas tecnicas**
- Introduzir feature flags para integracoes.
- Definir ambiente `staging`.
- Criar checklist de rollout.
- Criar runbook de incidentes.
- Definir plano de rollback para migrations e Edge Functions.

**Criterios de aceite**
- Toda release possui checklist e plano de reversao.

## Backlog Detalhado Por Sprint
### Sprint 1
- Corrigir build
- Corrigir lint
- Criar `typecheck`
- Saneamento de ambiente
- Criar pipeline CI inicial

### Sprint 2
- Refatorar stores por dominio
- Remover fallbacks demo do fluxo principal
- Unificar contratos de dados
- Criar camada de acesso ao Supabase

### Sprint 3
- Consolidar schema
- Criar migrations oficiais
- Ajustar grants e RLS
- Documentar acesso publico e autenticado

### Sprint 4
- Implementar agendamento transacional server-side
- Adicionar testes de concorrencia
- Ajustar UX de conflito

### Sprint 5
- Ativar Realtime
- Melhorar fluxo publico resiliente
- Adicionar testes E2E dos fluxos criticos

### Sprint 6
- Integrar Sentry
- Instrumentar eventos de produto
- Criar auditoria operacional

### Sprint 7
- Implementar Google Calendar
- Adicionar logs de sincronizacao
- Cobrir com testes de integracao

### Sprint 8
- Implementar motor de notificacao WhatsApp
- Persistir jobs e tentativas
- Validar templates e preview

### Sprint 9
- Autoatendimento do cliente
- Analytics confiaveis
- Staging e rollout controlado

## Historias Priorizadas Para Refinamento
### Alta prioridade
- Como desenvolvedor, quero um pipeline verde para poder evoluir o codigo com seguranca.
- Como dono, quero que meus dados fiquem isolados dos demais negocios.
- Como cliente, quero agendar sem risco de conflito.
- Como dono, quero ver novos agendamentos sem recarregar a tela.
- Como equipe, quero identificar falhas rapidamente.

### Media prioridade
- Como dono, quero conectar Google Calendar.
- Como dono, quero automatizar confirmacoes e lembretes.
- Como cliente, quero cancelar ou remarcar meu agendamento.
- Como dono, quero metricas confiaveis de desempenho.

### Baixa prioridade
- Como dono, quero recursos avancados de equipe e permissoes.
- Como negocio, quero pagamentos online e sinal de reserva.
- Como negocio, quero lista de espera inteligente.

## Definicao De Pronto
- Codigo revisado
- `lint`, `typecheck`, `build` e testes verdes
- Logs e monitoramento minimos implementados
- Documentacao tecnica atualizada
- Feature flag aplicada quando necessario
- Plano de rollback definido

## Riscos E Mitigacoes
| Risco | Impacto | Mitigacao |
|---|---|---|
| Divergencia entre frontend e schema | Alto | Consolidar migrations e gerar tipos a partir do banco |
| RLS quebrar fluxo publico | Alto | Testes de policy em staging e matriz de acesso documentada |
| Conflito de agendamentos por concorrencia | Alto | Criar operacao transacional server-side |
| Integracoes externas instaveis | Medio | Retries, logs, timeout e isolamento em Edge Functions |
| Regressao ao remover modo demo | Medio | Staging, massa de teste e smoke tests |

## Entregaveis De Documentacao
- Atualizacao do `README`
- Guia de setup local
- Guia de schema e migrations
- Guia de auth e RLS
- Guia de observabilidade
- Guia de release e rollback
- Guia de Google Calendar
- Guia de automacao WhatsApp

## Proximo Passo Recomendado
Iniciar imediatamente pela Fase 0 e criar um board com colunas:

1. Backlog
2. Refinado
3. Em desenvolvimento
4. Em revisao
5. Em teste
6. Pronto para release
7. Concluido

Para execucao imediata, a primeira frente de trabalho deve conter:
- corrigir `build`
- corrigir `lint`
- remover fallbacks demo do fluxo principal
- consolidar schema e RLS
- instalar base de testes e CI
