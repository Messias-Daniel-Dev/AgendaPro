# AgendaPro — SaaS de Gestão de Agendamentos

![AgendaPro Hero](./public/hero.png)

> **AgendaPro** é uma solução SaaS premium projetada para transformar a gestão de agendamentos em uma experiência de alta conversão, eliminando o caos do WhatsApp manual e reduzindo drasticamente os *no-shows*.

---

## 🚀 Diferenciais do Produto

O AgendaPro foi construído com foco em **Alta Fidelidade** e **Simplicidade Operacional**.

*   **⚡ Agendamento Público de Alta Conversão:** Uma página otimizada para o cliente final agendar em segundos, via mobile ou desktop.
*   **📱 Automação de WhatsApp:** Lembretes e confirmações automáticas para garantir a presença do cliente.
*   **📅 Sincronização Bidirecional:** Integração total com Google Calendar para evitar conflitos de horários.
*   **📊 Dashboard Financeiro:** Visão clara de faturamento real, ticket médio e métricas de fidelidade.
*   **🎨 Design System Premium:** Interface baseada em "Clean Design" com micro-animações e foco em usabilidade.

---

## 🛠️ Stack Tecnológica

*   **Frontend:** [React.js](https://reactjs.org/) + [TypeScript](https://www.typescriptlang.org/)
*   **Build Tool:** [Vite](https://vitejs.dev/)
*   **Estilização:** [TailwindCSS](https://tailwindcss.com/)
*   **Estado Global:** [Zustand](https://github.com/pmndrs/zustand)
*   **Backend & DB:** [Supabase](https://supabase.com/) (Postgres + Auth + Realtime)
*   **Ícones:** [Lucide React](https://lucide.dev/)

---

## 📦 Estrutura do Projeto

```bash
src/
├── components/     # Componentes UI reutilizáveis (Shadcn-like)
├── lib/            # Configurações de clientes (Supabase, etc)
├── pages/          # Telas principais (Dashboard, Booking, Login)
├── stores/         # Gerenciamento de estado com Zustand
├── types/          # Definições de tipos TypeScript
└── utils/          # Helpers e lógica de datas/formatação
```

---

## ⚙️ Configuração e Instalação

### 1. Clonar o repositório
```bash
git clone https://github.com/seu-usuario/AgendaPro.git
cd AgendaPro
```

### 2. Instalar dependências
```bash
npm install
```

### 3. Variáveis de Ambiente
Crie um arquivo `.env` na raiz do projeto e configure suas chaves do Supabase:
```env
VITE_SUPABASE_URL=sua_url_aqui
VITE_SUPABASE_ANON_KEY=sua_chave_aqui
```

### 4. Rodar o projeto
```bash
npm run dev
```

---

## 🗺️ Roadmap de Evolução

- [x] Autenticação e Onboarding Inicial
- [x] Dashboard Diário e Gestão de Serviços
- [x] Fluxo de Agendamento Público
- [x] Painel Financeiro e Métricas
- [ ] Automação Avançada de WhatsApp (Webhooks)
- [ ] Integração Plena com Google Calendar API
- [ ] Multi-filiais e Multi-profissionais

---

Desenvolvido com ❤️ para transformar negócios de serviço.
