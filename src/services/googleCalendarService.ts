// ========================================
// AgendaPro - Google Calendar Service
// ========================================

import { supabase } from '../lib/supabase';
import { logger } from './loggerService';

export const googleCalendarService = {
  /**
   * Gera a URL de autorização do Google
   */
  async getAuthUrl(): Promise<string> {
    // Em um cenário real, isso viria de uma Edge Function ou do backend.
    // Aqui estamos simulando o início do fluxo OAuth.
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    const redirectUri = `${window.location.origin}/dashboard/configuracoes?tab=google`;
    const scope = 'https://www.googleapis.com/auth/calendar.events.readonly https://www.googleapis.com/auth/calendar.events';
    
    return `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=code&scope=${scope}&access_type=offline&prompt=consent`;
  },

  /**
   * Troca o código de autorização pelo refresh token (via Edge Function)
   */
  async handleCallback(code: string, businessId: string): Promise<boolean> {
    try {
      // Chama uma Edge Function do Supabase para fazer a troca segura do segredo
      const { data, error } = await supabase.functions.invoke('google-oauth-callback', {
        body: { code, businessId }
      });

      if (error) throw error;
      return true;
    } catch (err) {
      logger.error('Falha no callback do Google OAuth', { error: err });
      return false;
    }
  },

  /**
   * Busca eventos do Google para uma data específica para verificar bloqueios
   */
  async getBlockedSlots(businessId: string, date: string): Promise<{ start: string; end: string }[]> {
    try {
      // Verifica se a integração está ativa e se temos o token
      const { data: business } = await supabase
        .from('businesses')
        .select('google_refresh_token, sync_google_enabled')
        .eq('id', businessId)
        .single();

      if (!business?.sync_google_enabled || !business?.google_refresh_token) {
        return [];
      }

      // Chama Edge Function para buscar os eventos do dia de forma segura
      const { data, error } = await supabase.functions.invoke('google-calendar-sync', {
        body: { businessId, date, action: 'fetch_events' }
      });

      if (error) throw error;
      return data.blockedIntervals || [];
    } catch (err) {
      logger.error('Falha ao sincronizar Google Calendar', { error: err });
      return [];
    }
  }
};
