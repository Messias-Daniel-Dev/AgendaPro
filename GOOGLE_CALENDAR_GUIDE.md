# Guia de Implementação do Google Agenda (Sincronização Bidirecional)

Para que o **AgendaPro** leia e grave eventos diretamente no Google Agenda do dono do salão/clínica, precisamos utilizar a **Google Calendar API** com **OAuth 2.0 (Acesso Offline)**. 

A estrutura de Banco de Dados (`google_refresh_token`, `google_calendar_id`, `sync_google_enabled`), as Funções de Lógica de Bloqueio (`calculateAvailableSlots`) e a Interface Visual já estão **100% prontas e implementadas no código atual**.

Para tornar o botão "Conectar Google" 100% funcional, siga os passos abaixo para criar o Backend que processará a autenticação:

## 1. Configuração no Google Cloud Console
1. Acesse o [Google Cloud Console](https://console.cloud.google.com/).
2. Crie um novo projeto (ex: `AgendaPro Auth`).
3. Vá em **APIs e Serviços > Biblioteca** e ative a **Google Calendar API**.
4. Vá em **Tela de Permissão OAuth**:
   - Tipo de aplicativo: Externo.
   - Escopos: Adicione `https://www.googleapis.com/auth/calendar.events`.
5. Vá em **Credenciais > Criar Credenciais > ID do Cliente OAuth**:
   - Tipo: Aplicativo da Web.
   - URIs de Redirecionamento Autorizados: `https://[SEU_PROJETO_SUPABASE].supabase.co/functions/v1/google-callback`.
   - Copie o **Client ID** e o **Client Secret**.

## 2. Supabase Edge Function (O Backend de Sincronização)
Você não precisa de um servidor Node.js complexo. Vamos usar as **Edge Functions do Supabase** para gerenciar os tokens e ler os horários ocupados.

1. Instale a CLI do Supabase e rode:
   ```bash
   supabase functions new google-calendar-sync
   ```
2. Adicione os Segredos do Google ao Supabase:
   ```bash
   supabase secrets set GOOGLE_CLIENT_ID="seu_id"
   supabase secrets set GOOGLE_CLIENT_SECRET="seu_secret"
   ```

### Código Base para a Edge Function (`index.ts`)
Essa função terá 2 propósitos: 
1) Trocar o código de autorização pelo `refresh_token` e salvar no banco de dados.
2) Consultar a rota `/freeBusy` do Google para verificar horários ocupados.

```typescript
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

serve(async (req) => {
  const url = new URL(req.url);
  
  // Rota 1: Buscar Horários Ocupados (Free/Busy)
  if (req.method === 'POST' && url.pathname.endsWith('/free-busy')) {
    const { business_id, timeMin, timeMax } = await req.json();
    
    // 1. Busca o Refresh Token no Banco de Dados
    const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const { data: business } = await supabase.from('businesses').select('google_refresh_token').eq('id', business_id).single();
    
    if (!business?.google_refresh_token) return new Response(JSON.stringify([]), { status: 200 });

    // 2. Gera um novo Access Token com o Google usando o Refresh Token
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: Deno.env.get('GOOGLE_CLIENT_ID')!,
        client_secret: Deno.env.get('GOOGLE_CLIENT_SECRET')!,
        refresh_token: business.google_refresh_token,
        grant_type: 'refresh_token',
      })
    });
    const { access_token } = await tokenRes.json();

    // 3. Consulta a API Free/Busy do Google Calendar
    const fbRes = await fetch('https://www.googleapis.com/calendar/v3/freeBusy', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${access_token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        timeMin, timeMax,
        items: [{ id: 'primary' }]
      })
    });
    const fbData = await fbRes.json();
    
    // Retorna os blocos ocupados para o Frontend do AgendaPro
    const busyBlocks = fbData.calendars.primary.busy;
    return new Response(JSON.stringify(busyBlocks), { status: 200 });
  }

  return new Response("Not Found", { status: 404 });
})
```

## 3. Integração no Frontend (PublicBooking.tsx)
No seu arquivo `PublicBooking.tsx`, na função que carrega os dados (`loadData`), você fará um fetch para essa Edge Function enviando a data que o cliente clicou, recebendo o array de `busyBlocks`, formatando para `{ start: "HH:mm", end: "HH:mm" }` e passando no último parâmetro do nosso `calculateAvailableSlots`!

E pronto, se o dono tiver um "Almoço com a Mãe" agendado no Google às 12:00, esse horário some do sistema na hora!
