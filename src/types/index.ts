// ========================================
// AgendaPro - Type Definitions
// ========================================

export interface Business {
  id: string;
  name: string;
  ownerId: string;
  services: Service[];
  schedule: WeekSchedule[];
  intervalMinutes: number;
  publicSlug: string;
  createdAt: string;
  webhookUrl?: string;
  msgConfirmation?: string;
  msgReminder?: string;
  googleRefreshToken?: string;
  googleCalendarId?: string;
  syncGoogleEnabled?: boolean;
}

export interface Service {
  id: string;
  businessId: string;
  name: string;
  durationMinutes: number;
  price: number;
}

export interface Client {
  id: string;
  businessId: string;
  name: string;
  phone: string;
  email?: string;
}

export type AppointmentStatus = 'agendado' | 'confirmado' | 'concluido' | 'cancelado' | 'nao_compareceu';

export interface Appointment {
  id: string;
  businessId: string;
  clientId: string;
  serviceId: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  status: AppointmentStatus;
  notes?: string;
  createdAt: string;
}

export interface WeekSchedule {
  dayOfWeek: number; // 0=Domingo, 1=Segunda ... 6=Sábado
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  enabled: boolean;
}

export interface Owner {
  id: string;
  name: string;
  email: string;
  createdAt?: string;
}

export interface TimeSlot {
  time: string; // HH:mm
  available: boolean;
  appointmentId?: string;
}

export const STATUS_LABELS: Record<AppointmentStatus, string> = {
  agendado: 'Agendado',
  confirmado: 'Confirmado',
  concluido: 'Concluído',
  cancelado: 'Cancelado',
  nao_compareceu: 'Não Compareceu',
};

export const STATUS_COLORS: Record<AppointmentStatus, { bg: string; text: string; dot: string }> = {
  agendado: { bg: 'bg-warning-50', text: 'text-warning-600', dot: 'bg-warning-500' },
  confirmado: { bg: 'bg-primary-50', text: 'text-primary-600', dot: 'bg-primary-500' },
  concluido: { bg: 'bg-success-50', text: 'text-success-600', dot: 'bg-success-500' },
  cancelado: { bg: 'bg-danger-50', text: 'text-danger-600', dot: 'bg-danger-500' },
  nao_compareceu: { bg: 'bg-gray-100', text: 'text-gray-600', dot: 'bg-gray-500' },
};

export const DAY_NAMES = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
export const DAY_NAMES_SHORT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
