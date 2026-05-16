import { create } from 'zustand';
import type { Appointment, Client, AppointmentStatus } from '../types';
import { demoClients, generateDemoAppointments } from '../utils/seedData';
import { triggerWebhook } from '../utils/helpers';
import { useBusinessStore } from './businessStore';
import { appointmentsService } from '../services/appointmentsService';
import { tracker } from '../services/trackingService';
import { logger } from '../services/loggerService';
import { notificationService } from '../services/notificationService';

interface AppointmentsState {
  appointments: Appointment[];
  clients: Client[];
  isLoading: boolean;
  loadAppointments: (businessId: string) => Promise<void>;
  updateStatus: (id: string, status: AppointmentStatus) => Promise<void>;
  addAppointment: (appointment: Omit<Appointment, 'id' | 'createdAt'>, client: Omit<Client, 'id'>) => Promise<boolean>;
  cancelAppointment: (id: string) => Promise<boolean>;
  subscribeToAppointments: (businessId: string) => () => void;
}

export const useAppointmentsStore = create<AppointmentsState>((set, get) => ({
  appointments: [],
  clients: [],
  isLoading: false,

  loadAppointments: async (businessId) => {
    set({ isLoading: true });
    
    const data = await appointmentsService.getByBusinessId(businessId);

    set({ 
      appointments: data.appointments, 
      clients: data.clients,
      isLoading: false 
    });
  },

  updateStatus: async (id, status) => {
    const success = await appointmentsService.updateStatus(id, status);
    if (success) {
      tracker.track('appointment_status_changed', { appointmentId: id, status });
      set(state => {
        const updatedApts = state.appointments.map(a => a.id === id ? { ...a, status } : a);
        
        const apt = state.appointments.find(a => a.id === id);
        const business = useBusinessStore.getState().business;
        if (apt && business && business.webhookUrl) {
          const client = state.clients.find(c => c.id === apt.clientId);
          const service = business.services.find(s => s.id === apt.serviceId);
          if (client && service) {
            let template = '';
            if (status === 'confirmado') template = business.msgConfirmation || '';
            else if (status === 'agendado') template = business.msgReminder || '';
            
            if (template) {
              notificationService.sendWhatsAppNotification(business.webhookUrl, template, { ...apt, status }, client, service);
            }
          }
        }
        
        return { appointments: updatedApts };
      });
    }
  },

  addAppointment: async (appointment, clientData) => {
    const clientId = await appointmentsService.ensureClient(appointment.businessId, clientData);
    if (!clientId) return false;

    const result = await appointmentsService.createAppointment({
      ...appointment,
      clientId
    });

    if (result.success) {
      tracker.track('appointment_created', { 
        businessId: appointment.businessId, 
        serviceId: appointment.serviceId,
        date: appointment.date
      });
      const business = useBusinessStore.getState().business;
      if (business && business.webhookUrl && business.msgConfirmation) {
        const service = business.services.find(s => s.id === appointment.serviceId);
        if (service) {
          notificationService.sendWhatsAppNotification(business.webhookUrl, business.msgConfirmation, appointment, clientData, service);
        }
      }
      return true;
    } else {
      logger.error('Falha no agendamento', { error: result.error, appointment });
      return false;
    }
  },

  cancelAppointment: async (id) => {
    const apt = get().appointments.find(a => a.id === id);
    if (!apt) return false;
    
    // Simplesmente reutiliza o updateStatus para consistência
    await get().updateStatus(id, 'cancelado');
    tracker.track('appointment_cancelled', { appointmentId: id });
    return true;
  },

  subscribeToAppointments: (businessId) => {
    const channel = supabase
      .channel(`appointments-${businessId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'appointments',
          filter: `business_id=eq.${businessId}`
        },
        (payload) => {
          const { eventType, new: newRow, old: oldRow } = payload;
          
          set((state) => {
            if (eventType === 'INSERT') {
              const newApt = (newRow as any).id ? (newRow as any) : null;
              if (newApt) {
                // Evita duplicatas se já inserido localmente
                if (state.appointments.some(a => a.id === newApt.id)) return state;
                const mapped = appointmentsService.mapRow(newApt);
                return { appointments: [...state.appointments, mapped] };
              }
            } else if (eventType === 'UPDATE') {
              const updatedApt = appointmentsService.mapRow(newRow as any);
              return {
                appointments: state.appointments.map((a) => (a.id === updatedApt.id ? updatedApt : a))
              };
            } else if (eventType === 'DELETE') {
              return {
                appointments: state.appointments.filter((a) => a.id !== (oldRow as any).id)
              };
            }
            return state;
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }
}));
