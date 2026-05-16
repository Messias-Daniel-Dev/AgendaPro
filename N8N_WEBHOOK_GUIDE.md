# Guia de Automação de WhatsApp (n8n + WAHA) para o AgendaPro

O **AgendaPro** agora está preparado para enviar um gatilho instantâneo (Webhook) com os dados do cliente toda vez que um novo agendamento for concluído no site público. Você pode interceptar esse Webhook no **n8n** e automatizar os envios de WhatsApp via **WAHA / Evolution API**.

## 1. O que o AgendaPro envia no Webhook?

Sempre que o cliente agendar, o AgendaPro fará um `POST` na URL configurada com o seguinte JSON:

```json
{
  "event": "new_appointment",
  "client": {
    "name": "Maria Silva",
    "phone": "11999999999"
  },
  "service": {
    "name": "Corte de Cabelo"
  },
  "appointment": {
    "date": "2026-05-15",
    "time": "14:00"
  },
  "messages": {
    "confirmation": "Olá {cliente}, seu agendamento para {servico} no dia {data} às {hora} está confirmado! ✅",
    "reminder": "Olá {cliente}, lembrando do seu agendamento hoje às {hora} para {servico}. Até logo! ⏱️"
  }
}
```

## 2. Configurando o Fluxo no n8n

Siga este passo a passo para criar a automação perfeita contra furos:

1. **Crie um Node "Webhook"**
   - Método: `POST`
   - Copie a *Test URL* (e depois a *Production URL*) e cole dentro do painel do AgendaPro (Configurações > WhatsApp).

2. **Crie um Node "Set" ou "Code" (Substituição de Variáveis)**
   Você vai pegar o texto cru de `confirmation` e substituir as tags pelo valor real que chegou.
   *Exemplo em Javascript no Node Code:*
   ```javascript
   const body = $input.item.json;
   
   // Prepara texto de confirmação
   let confirmMsg = body.messages.confirmation;
   confirmMsg = confirmMsg.replace('{cliente}', body.client.name.split(' ')[0]);
   confirmMsg = confirmMsg.replace('{servico}', body.service.name);
   // Formatar a data se quiser, mas ela já vem como YYYY-MM-DD
   confirmMsg = confirmMsg.replace('{data}', body.appointment.date.split('-').reverse().join('/'));
   confirmMsg = confirmMsg.replace('{hora}', body.appointment.time);
   
   // Prepara texto de lembrete
   let remindMsg = body.messages.reminder;
   remindMsg = remindMsg.replace('{cliente}', body.client.name.split(' ')[0]);
   remindMsg = remindMsg.replace('{servico}', body.service.name);
   remindMsg = remindMsg.replace('{hora}', body.appointment.time);

   return { ...body, finalConfirmation: confirmMsg, finalReminder: remindMsg };
   ```

3. **Envie a Confirmação (Node HTTP Request -> WAHA)**
   - Método: `POST` na sua URL do WAHA (ex: `http://waha:3000/api/sendText`)
   - Payload:
     ```json
     {
       "session": "default",
       "chatId": "{{$json.client.phone}}@c.us",
       "text": "{{$json.finalConfirmation}}"
     }
     ```

4. **Node "Wait" (Lembrete de 2 horas antes)**
   - Adicione o Node `Wait`.
   - Configure para retomar numa data/hora específica (Resume at specific time).
   - Use uma expressão para calcular: `{{ DateTime.fromISO($json.appointment.date + 'T' + $json.appointment.time).minus({ hours: 2 }) }}`
   
5. **Envie o Lembrete (Node HTTP Request -> WAHA)**
   - Igual ao passo 3, mas enviando o `{{$json.finalReminder}}`.

---
**💡 Dica de Ouro:** Teste o fluxo na página pública de agendamento usando um número de celular real seu para garantir que o número chegou sem caracteres especiais e que o Webhook foi acionado.
