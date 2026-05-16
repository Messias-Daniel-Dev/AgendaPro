import type { 
  Business, Service, Client, Appointment, 
  Owner, WeekSchedule, AppointmentStatus 
} from '../types';

export function mapServiceRow(service: any): Service {
  return {
    id: service.id,
    businessId: service.business_id,
    name: service.name,
    durationMinutes: service.duration_minutes,
    price: Number(service.price),
  };
}

export function mapBusinessRow(business: any, services: Service[]): Business {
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

export function mapClientRow(client: any): Client {
  return {
    id: client.id,
    businessId: client.business_id,
    name: client.name,
    phone: client.phone,
    email: client.email ?? undefined,
  };
}

export function mapAppointmentRow(appointment: any): Appointment {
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
