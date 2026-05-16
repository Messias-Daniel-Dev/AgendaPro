// ========================================
// AgendaPro - Utility Functions
// ========================================

import type { Appointment, WeekSchedule, TimeSlot, Service, Client } from '../types';
import { v4 as uuidv4 } from 'uuid';

/**
 * Dispara o webhook enviando os dados do agendamento para automação.
 */
export async function triggerWebhook(
  url: string,
  template: string,
  appointment: Appointment | Partial<Appointment>,
  client: Client | { name: string; phone: string },
  service: Service | { name: string }
) {
  if (!url) return;

  const msg = template
    .replace('{cliente}', client.name.split(' ')[0])
    .replace('{servico}', service.name)
    .replace('{data}', formatDateShort(appointment.date || ''))
    .replace('{hora}', appointment.startTime || '');

  try {
    await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        event: 'appointment_status_changed',
        message: msg,
        client_phone: client.phone.replace(/\D/g, ''),
        client_name: client.name,
        service: service.name,
        date: appointment.date,
        time: appointment.startTime,
        status: appointment.status
      })
    });
  } catch (err) {
    console.error('Falha ao disparar webhook:', err);
  }
}

/**
 * Gera um ID único simples
 */
export function generateId(): string {
  return uuidv4();
}

/**
 * Gera um slug público a partir do nome do negócio
 */
export function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') + '-' + generateId().slice(0, 4);
}

/**
 * Formata uma data para exibição: "Ter, 14 de Mai"
 */
export function formatDateShort(dateStr: string): string {
  const date = new Date(dateStr + 'T12:00:00');
  const days = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  return `${days[date.getDay()]}, ${date.getDate()} de ${months[date.getMonth()]}`;
}

/**
 * Formata uma data completa: "Terça-feira, 14 de Maio de 2026"
 */
export function formatDateFull(dateStr: string): string {
  const date = new Date(dateStr + 'T12:00:00');
  const days = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
  const months = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  return `${days[date.getDay()]}, ${date.getDate()} de ${months[date.getMonth()]} de ${date.getFullYear()}`;
}

/**
 * Retorna a data atual no formato YYYY-MM-DD
 */
export function getTodayStr(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

/**
 * Converte minutos para string HH:mm
 */
export function minutesToTime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/**
 * Converte string HH:mm para minutos
 */
export function timeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

/**
 * Adiciona minutos a um horário HH:mm
 */
export function addMinutesToTime(time: string, minutes: number): string {
  return minutesToTime(timeToMinutes(time) + minutes);
}

/**
 * Calcula os slots livres para uma data e serviço
 */
export function calculateAvailableSlots(
  date: string,
  service: Service,
  schedule: WeekSchedule[],
  appointments: Appointment[],
  intervalMinutes: number,
  blockedIntervals: { start: string; end: string }[] = []
): TimeSlot[] {
  const dateObj = new Date(date + 'T12:00:00');
  const dayOfWeek = dateObj.getDay();
  const daySchedule = schedule.find((s) => s.dayOfWeek === dayOfWeek);

  if (!daySchedule || !daySchedule.enabled) {
    return [];
  }

  const startMinutes = timeToMinutes(daySchedule.startTime);
  const endMinutes = timeToMinutes(daySchedule.endTime);
  const slotDuration = service.durationMinutes;
  const totalSlotTime = slotDuration + intervalMinutes;

  // Agendamentos do dia que não foram cancelados
  const dayAppointments = appointments.filter(
    (a) => a.date === date && a.status !== 'cancelado'
  );

  const slots: TimeSlot[] = [];
  let currentMinute = startMinutes;

  while (currentMinute + slotDuration <= endMinutes) {
    const slotTime = minutesToTime(currentMinute);
    const slotEndMinute = currentMinute + slotDuration;

    // Verifica se o slot conflita com algum agendamento existente
    const conflicting = dayAppointments.find((appt) => {
      const apptStart = timeToMinutes(appt.startTime);
      const apptEnd = timeToMinutes(appt.endTime);
      // Overlap check: slots se sobrepõem se um começa antes do outro terminar
      return currentMinute < apptEnd && slotEndMinute > apptStart;
    });

    // Verifica bloqueios do Google Agenda
    const isBlocked = blockedIntervals.some((block) => {
      const blockStart = timeToMinutes(block.start);
      const blockEnd = timeToMinutes(block.end);
      return currentMinute < blockEnd && slotEndMinute > blockStart;
    });

    slots.push({
      time: slotTime,
      available: !conflicting && !isBlocked,
      appointmentId: conflicting?.id,
    });

    currentMinute += totalSlotTime;
  }

  return slots;
}

/**
 * Verifica se um cancelamento está dentro do prazo (2h antes)
 */
export function canCancel(date: string, startTime: string): boolean {
  const appointmentDate = new Date(`${date}T${startTime}:00`);
  const now = new Date();
  const diffMs = appointmentDate.getTime() - now.getTime();
  const diffHours = diffMs / (1000 * 60 * 60);
  return diffHours >= 2;
}

/**
 * Formata um telefone brasileiro
 */
export function formatPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 11) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  }
  if (digits.length === 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return phone;
}

/**
 * Valida formato de e-mail
 */
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * Valida telefone (10-11 dígitos)
 */
export function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 11;
}

/**
 * Retorna saudação baseada no horário
 */
export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Bom dia';
  if (hour < 18) return 'Boa tarde';
  return 'Boa noite';
}

/**
 * Retorna os próximos N dias como array de strings YYYY-MM-DD
 */
export function getNextDays(count: number): string[] {
  const days: string[] = [];
  const today = new Date();
  for (let i = 0; i < count; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() + i);
    days.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`);
  }
  return days;
}
