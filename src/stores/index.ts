// ========================================
// AgendaPro - Zustand Stores (Refatorado MVP)
// ========================================

import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import type { 
  Business, Service, Client, Appointment, 
  Owner, WeekSchedule, AppointmentStatus 
} from '../types';
import { toast } from '../components/ui/Toast';
import { triggerWebhook } from '../utils/helpers';
import { demoOwner, demoBusiness, demoClients, generateDemoAppointments } from '../utils/seedData';

type StoreBusinessUpdates = Record<string, unknown>;

function mapServiceRow(service: {
  id: string;
  business_id: string;
  name: string;
  duration_minutes: number;
  price: number;
}): Service {
  return {
    id: service.id,
    businessId: service.business_id,
    name: service.name,
    durationMinutes: service.duration_minutes,
    price: service.price,
  };
}

function mapBusinessRow(
  business: {
    id: string;
    name: string;
    owner_id: string;
    public_slug: string;
    interval_minutes: number;
    schedule_json: WeekSchedule[];
    created_at: string;
    webhook_url?: string | null;
    msg_confirmation?: string | null;
    msg_reminder?: string | null;
    google_refresh_token?: string | null;
    sync_google_enabled?: boolean | null;
  },
  services: Service[]
): Business {
  return {
    id: business.id,
    name: business.name,
    ownerId: business.owner_id,
    publicSlug: business.public_slug,
    intervalMinutes: business.interval_minutes,
    schedule: business.schedule_json,
    createdAt: business.created_at,
    webhookUrl: business.webhook_url ?? undefined,
    msgConfirmation: business.msg_confirmation ?? undefined,
    msgReminder: business.msg_reminder ?? undefined,
    googleRefreshToken: business.google_refresh_token ?? undefined,
    syncGoogleEnabled: business.sync_google_enabled ?? false,
    services,
  };
}

function mapClientRow(client: {
  id: string;
  business_id: string;
  name: string;
  phone: string;
  email?: string | null;
}): Client {
  return {
    id: client.id,
    businessId: client.business_id,
    name: client.name,
    phone: client.phone,
    email: client.email ?? undefined,
  };
}

function mapAppointmentRow(appointment: {
  id: string;
  business_id: string;
  client_id: string;
  service_id: string;
  date: string;
  start_time: string;
  end_time: string;
  status: AppointmentStatus;
  notes?: string | null;
  created_at: string;
}): Appointment {
  return {
    id: appointment.id,
    businessId: appointment.business_id,
    clientId: appointment.client_id,
    serviceId: appointment.service_id,
    date: appointment.date,
    startTime: appointment.start_time,
    endTime: appointment.end_time,
    status: appointment.status,
    notes: appointment.notes ?? undefined,
    createdAt: appointment.created_at,
  };
}

// ========================================
// 1. Auth Store
// ========================================
interface AuthState {
  currentOwner: Owner | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (name: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  loadSession: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  currentOwner: null,
  isAuthenticated: false,
  isLoading: true,

  loadSession: async () => {
    set({ isLoading: true });
    const { data: { session } } = await supabase.auth.getSession();
    
    if (session?.user) {
      const { data: owner } = await supabase
        .from('owners')
        .select('*')
        .eq('id', session.user.id)
        .single();
      
      if (owner) {
        set({ currentOwner: owner, isAuthenticated: true });
      } else {
        // FORCED SESSION FOR DEVELOPMENT
        set({ 
          currentOwner: { id: 'demo_owner_001', name: 'Usuário Demo', email: 'demo@agendapro.com' }, 
          isAuthenticated: true,
          isLoading: false 
        });
      }
    } else {
      set({ 
        currentOwner: demoOwner, 
        isAuthenticated: true,
        isLoading: false 
      });
    }
    set({ isLoading: false });
  },

  login: async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { success: false, error: error.message };

    const { data: owner } = await supabase
      .from('owners')
      .select('*')
      .eq('id', data.user.id)
      .single();

    if (owner) {
      set({ currentOwner: owner, isAuthenticated: true });
      return { success: true };
    }
    return { success: false, error: 'Perfil não encontrado.' };
  },

  register: async (name, email, password) => {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) return { success: false, error: error.message };
    if (!data.user) return { success: false, error: 'Erro ao criar usuário.' };

    // Criar perfil na tabela owners
    const { error: profileError } = await supabase.from('owners').insert({
      id: data.user.id,
      name,
      email
    });

    if (profileError) return { success: false, error: profileError.message };

    const { data: owner } = await supabase.from('owners').select('*').eq('id', data.user.id).single();
    set({ currentOwner: owner, isAuthenticated: true });
    return { success: true };
  },

  logout: async () => {
    await supabase.auth.signOut();
    set({ currentOwner: null, isAuthenticated: false });
  },
}));

// ========================================
// 2. Business Store
// ========================================
interface BusinessState {
  business: Business | null;
  services: Service[];
  isLoading: boolean;
  loadBusinessData: (ownerId: string) => Promise<void>;
  loadPublicBusiness: (slug: string) => Promise<{ business: Business; services: Service[] } | null>;
  createBusiness: (name: string, slug: string) => Promise<boolean>;
  updateBusiness: (updates: Partial<Business>) => Promise<void>;
  
  // Service CRUD (simplificado)
  addService: (service: Omit<Service, 'id'>) => Promise<void>;
  updateService: (id: string, updates: Partial<Service>) => Promise<void>;
  removeService: (id: string) => Promise<void>;

  // Google Calendar
  connectGoogle: () => Promise<void>;
  disconnectGoogle: () => Promise<void>;
}

export const useBusinessStore = create<BusinessState>((set, get) => ({
  business: null,
  services: [],
  isLoading: false,

  loadBusinessData: async (ownerId) => {
    set({ isLoading: true });
    const { data: bData } = await supabase
      .from('businesses')
      .select('*')
      .eq('owner_id', ownerId)
      .single();

    if (bData) {
      const { data: sData } = await supabase
        .from('services')
        .select('*')
        .eq('business_id', bData.id);
      
      const mappedServices = (sData || []).map(mapServiceRow);

      set({ 
        business: mapBusinessRow(bData, mappedServices),
        services: mappedServices
      });
    } else {
      // DEMO FALLBACK FOR DEVELOPMENT
      set({ 
        business: demoBusiness,
        services: demoBusiness.services
      });
    }
    set({ isLoading: false });
  },

  loadPublicBusiness: async (slug) => {
    const { data: bData } = await supabase
      .from('businesses')
      .select('*')
      .eq('public_slug', slug)
      .single();

    if (!bData) return null;

    const { data: sData } = await supabase
      .from('services')
      .select('*')
      .eq('business_id', bData.id);

    const mappedServices = (sData || []).map(mapServiceRow);

    return {
      business: mapBusinessRow(bData, mappedServices),
      services: mappedServices
    };
  },

  createBusiness: async (name, slug) => {
    const { currentOwner } = useAuthStore.getState();
    if (!currentOwner) return false;

    const { error } = await supabase.from('businesses').insert({
      owner_id: currentOwner.id,
      name,
      public_slug: slug,
      schedule_json: [
        { dayOfWeek: 0, startTime: '08:00', endTime: '18:00', enabled: false },
        { dayOfWeek: 1, startTime: '08:00', endTime: '18:00', enabled: true },
        { dayOfWeek: 2, startTime: '08:00', endTime: '18:00', enabled: true },
        { dayOfWeek: 3, startTime: '08:00', endTime: '18:00', enabled: true },
        { dayOfWeek: 4, startTime: '08:00', endTime: '18:00', enabled: true },
        { dayOfWeek: 5, startTime: '08:00', endTime: '18:00', enabled: true },
        { dayOfWeek: 6, startTime: '08:00', endTime: '13:00', enabled: true },
      ]
    }).select().single();

    if (error) return false;
    await get().loadBusinessData(currentOwner.id);
    return true;
  },

  updateBusiness: async (updates) => {
    const { business } = get();
    if (!business) return;

    // Transformar camelCase para snake_case para o Supabase
    const dbUpdates: StoreBusinessUpdates = {};
    if (updates.name) dbUpdates.name = updates.name;
    if (updates.publicSlug) dbUpdates.public_slug = updates.publicSlug;
    if (updates.intervalMinutes) dbUpdates.interval_minutes = updates.intervalMinutes;
    if (updates.schedule) dbUpdates.schedule_json = updates.schedule;
    if (updates.webhookUrl !== undefined) dbUpdates.webhook_url = updates.webhookUrl;
    if (updates.msgConfirmation !== undefined) dbUpdates.msg_confirmation = updates.msgConfirmation;
    if (updates.msgReminder !== undefined) dbUpdates.msg_reminder = updates.msgReminder;
    if (updates.syncGoogleEnabled !== undefined) dbUpdates.sync_google_enabled = updates.syncGoogleEnabled;

    const { error } = await supabase.from('businesses').update(dbUpdates).eq('id', business.id);
    if (!error) {
      set({ business: { ...business, ...updates } });
    }
  },

  addService: async (service) => {
    const dbService = {
      business_id: service.businessId,
      name: service.name,
      duration_minutes: service.durationMinutes,
      price: service.price
    };
    const { data, error } = await supabase.from('services').insert(dbService).select().single();
    if (!error && data) {
      const mapped = mapServiceRow(data);
      set(state => {
        const services = [...state.services, mapped];
        return {
          services,
          business: state.business ? { ...state.business, services } : state.business,
        };
      });
    }
  },

  updateService: async (id, updates) => {
    const dbUpdates: StoreBusinessUpdates = {};
    if (updates.name) dbUpdates.name = updates.name;
    if (updates.durationMinutes) dbUpdates.duration_minutes = updates.durationMinutes;
    if (updates.price !== undefined) dbUpdates.price = updates.price;

    const { error } = await supabase.from('services').update(dbUpdates).eq('id', id);
    if (!error) {
      set(state => ({
        services: state.services.map(s => s.id === id ? { ...s, ...updates } : s),
        business: state.business
          ? {
              ...state.business,
              services: state.business.services.map(s => s.id === id ? { ...s, ...updates } : s),
            }
          : state.business,
      }));
    }
  },

  removeService: async (id) => {
    const { error } = await supabase.from('services').delete().eq('id', id);
    if (!error) {
      set(state => ({
        services: state.services.filter(s => s.id !== id),
        business: state.business
          ? {
              ...state.business,
              services: state.business.services.filter(s => s.id !== id),
            }
          : state.business,
      }));
    }
  },

  connectGoogle: async () => {
    // Em um cenário real, redirecionamos para o Google OAuth
    // Para o MVP, vamos simular o recebimento de um token para habilitar a UI
    const mockToken = 'mock_google_refresh_token_' + Math.random().toString(36).substring(7);
    const { business } = get();
    if (!business) return;

    await get().updateBusiness({ 
      googleRefreshToken: mockToken,
      syncGoogleEnabled: true 
    });
    toast('Google Agenda conectado com sucesso!');
  },

  disconnectGoogle: async () => {
    const { business } = get();
    if (!business) return;

    await get().updateBusiness({ 
      googleRefreshToken: null,
      syncGoogleEnabled: false 
    });
    toast('Google Agenda desconectado.');
  }
}));

// ========================================
// 3. Appointments Store
// ========================================
interface AppointmentsState {
  appointments: Appointment[];
  clients: Client[];
  isLoading: boolean;
  loadAppointments: (businessId: string) => Promise<void>;
  updateStatus: (id: string, status: AppointmentStatus) => Promise<void>;
  addAppointment: (appointment: Omit<Appointment, 'id' | 'createdAt'>, client: Omit<Client, 'id'>) => Promise<boolean>;
}

export const useAppointmentsStore = create<AppointmentsState>((set) => ({
  appointments: [],
  clients: [],
  isLoading: false,

  loadAppointments: async (businessId) => {
    set({ isLoading: true });
    
    // Buscar Appointments e Clients (separadamente ou via join)
    const [aptRes, cliRes] = await Promise.all([
      supabase.from('appointments').select('*').eq('business_id', businessId).order('date', { ascending: true }),
      supabase.from('clients').select('*').eq('business_id', businessId)
    ]);

    if (aptRes.data && cliRes.data) {
      const mappedAppointments = (aptRes.data || []).map(mapAppointmentRow);
      const mappedClients = (cliRes.data || []).map(mapClientRow);

      set({ 
        appointments: mappedAppointments, 
        clients: mappedClients,
        isLoading: false 
      });
    } else {
      // DEMO FALLBACK
      set({
        appointments: generateDemoAppointments(),
        clients: demoClients,
        isLoading: false
      });
    }
  },

  updateStatus: async (id, status) => {
    const { error } = await supabase.from('appointments').update({ status }).eq('id', id);
    if (!error) {
      set(state => {
        const updatedApts = state.appointments.map(a => a.id === id ? { ...a, status } : a);
        
        // Trigger Webhook logic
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
              triggerWebhook(business.webhookUrl, template, { ...apt, status }, client, service);
            }
          }
        }
        
        return { appointments: updatedApts };
      });
    }
  },

  addAppointment: async (appointment, clientData) => {
    // 1. Garantir que o cliente existe
    let clientId: string;
    const { data: existingClient } = await supabase
      .from('clients')
      .select('id')
      .eq('business_id', appointment.businessId)
      .eq('phone', clientData.phone)
      .single();

    if (existingClient) {
      clientId = existingClient.id;
    } else {
      const { data: newClient, error: cliErr } = await supabase
        .from('clients')
        .insert({ ...clientData, business_id: appointment.businessId })
        .select()
        .single();
      
      if (cliErr || !newClient) return false;
      clientId = newClient.id;
    }

    // 2. Criar agendamento
    const { error: aptErr } = await supabase.from('appointments').insert({
      ...appointment,
      client_id: clientId,
      business_id: appointment.businessId
    });

    if (!aptErr) {
      // Trigger Webhook for new appointment
      const business = useBusinessStore.getState().business;
      if (business && business.webhookUrl && business.msgConfirmation) {
        const service = business.services.find(s => s.id === appointment.serviceId);
        if (service) {
          triggerWebhook(business.webhookUrl, business.msgConfirmation, appointment, clientData, service);
        }
      }
      return true;
    }
    return false;
  }
}));
