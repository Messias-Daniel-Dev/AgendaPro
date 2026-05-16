import { supabase } from '../lib/supabase';
import type { Appointment, Client, AppointmentStatus } from '../types';
import { mapAppointmentRow, mapClientRow } from './mappers';

export const appointmentsService = {
  async getByBusinessId(businessId: string): Promise<{ appointments: Appointment[]; clients: Client[] }> {
    const [aptRes, cliRes] = await Promise.all([
      supabase.from('appointments').select('*').eq('business_id', businessId).order('date', { ascending: true }),
      supabase.from('clients').select('*').eq('business_id', businessId)
    ]);

    return {
      appointments: (aptRes.data || []).map(mapAppointmentRow),
      clients: (cliRes.data || []).map(mapClientRow)
    };
  },

  async updateStatus(id: string, status: AppointmentStatus): Promise<boolean> {
    const { error } = await supabase.from('appointments').update({ status }).eq('id', id);
    return !error;
  },

  async ensureClient(businessId: string, clientData: Omit<Client, 'id'>): Promise<string | null> {
    const { data: existingClient } = await supabase
      .from('clients')
      .select('id')
      .eq('business_id', businessId)
      .eq('phone', clientData.phone)
      .single();

    if (existingClient) return existingClient.id;

    const { data: newClient, error: cliErr } = await supabase
      .from('clients')
      .insert({ ...clientData, business_id: businessId })
      .select()
      .single();
    
    if (cliErr || !newClient) return null;
    return newClient.id;
  },

  async createAppointment(appointment: Omit<Appointment, 'id' | 'createdAt'>): Promise<{ success: boolean; error?: string }> {
    const { data, error } = await supabase.rpc('safe_create_appointment', {
      p_business_id: appointment.businessId,
      p_client_id: appointment.clientId,
      p_service_id: appointment.serviceId,
      p_date: appointment.date,
      p_start_time: appointment.startTime,
      p_end_time: appointment.endTime,
      p_notes: appointment.notes || null
    });

    if (error) {
      console.error('Erro ao criar agendamento:', error);
      return { success: false, error: error.message };
    }
    
    return { success: data.success, error: data.error };
  },

  mapRow: mapAppointmentRow
};
