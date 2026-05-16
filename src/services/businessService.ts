import { supabase } from '../lib/supabase';
import type { Business, Service } from '../types';
import { mapBusinessRow, mapServiceRow } from './mappers';

export const businessService = {
  async getByOwnerId(ownerId: string): Promise<{ business: Business; services: Service[] } | null> {
    const { data: bData, error: bError } = await supabase
      .from('businesses')
      .select('*')
      .eq('owner_id', ownerId)
      .single();

    if (bError || !bData) return null;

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

  async getBySlug(slug: string): Promise<{ business: Business; services: Service[] } | null> {
    const { data: bData, error: bError } = await supabase
      .from('businesses')
      .select('*')
      .eq('public_slug', slug)
      .single();

    if (bError || !bData) return null;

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

  async create(name: string, slug: string, ownerId: string): Promise<Business | null> {
    const { data, error } = await supabase.from('businesses').insert({
      owner_id: ownerId,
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

    if (error || !data) return null;
    return mapBusinessRow(data, []);
  },

  async update(businessId: string, updates: Partial<Business>): Promise<boolean> {
    const dbUpdates: any = {};
    if (updates.name) dbUpdates.name = updates.name;
    if (updates.publicSlug) dbUpdates.public_slug = updates.publicSlug;
    if (updates.intervalMinutes) dbUpdates.interval_minutes = updates.intervalMinutes;
    if (updates.schedule) dbUpdates.schedule_json = updates.schedule;
    if (updates.webhookUrl !== undefined) dbUpdates.webhook_url = updates.webhookUrl;
    if (updates.msgConfirmation !== undefined) dbUpdates.msg_confirmation = updates.msgConfirmation;
    if (updates.msgReminder !== undefined) dbUpdates.msg_reminder = updates.msgReminder;
    if (updates.syncGoogleEnabled !== undefined) dbUpdates.sync_google_enabled = updates.syncGoogleEnabled;
    if (updates.googleRefreshToken !== undefined) dbUpdates.google_refresh_token = updates.googleRefreshToken;

    const { error } = await supabase.from('businesses').update(dbUpdates).eq('id', businessId);
    return !error;
  },

  async addService(service: Omit<Service, 'id'>): Promise<Service | null> {
    const dbService = {
      business_id: service.businessId,
      name: service.name,
      duration_minutes: service.durationMinutes,
      price: service.price
    };
    const { data, error } = await supabase.from('services').insert(dbService).select().single();
    if (error || !data) return null;
    return mapServiceRow(data);
  },

  async updateService(id: string, updates: Partial<Service>): Promise<boolean> {
    const dbUpdates: any = {};
    if (updates.name) dbUpdates.name = updates.name;
    if (updates.durationMinutes) dbUpdates.duration_minutes = updates.durationMinutes;
    if (updates.price !== undefined) dbUpdates.price = updates.price;

    const { error } = await supabase.from('services').update(dbUpdates).eq('id', id);
    return !error;
  },

  async removeService(id: string): Promise<boolean> {
    const { error } = await supabase.from('services').delete().eq('id', id);
    return !error;
  }
};
