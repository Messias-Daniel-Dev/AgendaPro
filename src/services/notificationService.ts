// ========================================
// AgendaPro - Notification Service
// ========================================

import { logger } from './loggerService';
import { tracker } from './trackingService';
import { formatDateShort } from '../utils/helpers';
import type { Appointment, Client, Service } from '../types';

export const notificationService = {
  /**
   * Dispara uma notificação via Webhook (WhatsApp)
   */
  async sendWhatsAppNotification(
    url: string,
    template: string,
    appointment: Appointment | Partial<Appointment>,
    client: Client | { name: string; phone: string },
    service: Service | { name: string }
  ): Promise<boolean> {
    if (!url) return false;

    const msg = template
      .replace('{cliente}', client.name.split(' ')[0])
      .replace('{servico}', service.name)
      .replace('{data}', formatDateShort(appointment.date || ''))
      .replace('{hora}', appointment.startTime || '');

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: 'notification_sent',
          message: msg,
          client_phone: client.phone.replace(/\D/g, ''),
          client_name: client.name,
          service: service.name,
          date: appointment.date,
          time: appointment.startTime,
          status: appointment.status,
          timestamp: new Date().toISOString()
        })
      });

      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

      tracker.track('appointment_status_changed', { 
        method: 'whatsapp', 
        status: appointment.status,
        appointmentId: appointment.id 
      });

      return true;
    } catch (err) {
      logger.error('Falha ao disparar notificação WhatsApp', { 
        error: err, 
        appointmentId: appointment.id 
      });
      return false;
    }
  }
};
