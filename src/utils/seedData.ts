// ========================================
// AgendaPro - Seed Data for Demo
// ========================================

import type { Business, Owner, Client, Appointment, WeekSchedule } from '../types';
import { generateId } from './helpers';

const DEMO_BUSINESS_ID = 'demo_biz_001';
const DEMO_OWNER_ID = 'demo_owner_001';

// ========== Demo Owner ==========
export const demoOwner: Owner = {
  id: DEMO_OWNER_ID,
  name: 'Maria Oliveira',
  email: 'demo@agendapro.com',
};

// ========== Demo Business ==========
const demoSchedule: WeekSchedule[] = [
  { dayOfWeek: 0, startTime: '09:00', endTime: '14:00', enabled: false },
  { dayOfWeek: 1, startTime: '08:00', endTime: '19:00', enabled: true },
  { dayOfWeek: 2, startTime: '08:00', endTime: '19:00', enabled: true },
  { dayOfWeek: 3, startTime: '08:00', endTime: '19:00', enabled: true },
  { dayOfWeek: 4, startTime: '08:00', endTime: '19:00', enabled: true },
  { dayOfWeek: 5, startTime: '08:00', endTime: '19:00', enabled: true },
  { dayOfWeek: 6, startTime: '08:00', endTime: '14:00', enabled: true },
];

const serviceIds = {
  corte: 'svc_corte_001',
  barba: 'svc_barba_002',
  manicure: 'svc_manicure_003',
  pedicure: 'svc_pedicure_004',
  sobrancelha: 'svc_sobrancelha_005',
  hidratacao: 'svc_hidratacao_006',
};

export const demoBusiness: Business = {
  id: DEMO_BUSINESS_ID,
  name: 'Studio Beauty Maria',
  ownerId: DEMO_OWNER_ID,
  publicSlug: 'studio-beauty-maria-demo',
  intervalMinutes: 10,
  createdAt: new Date().toISOString(),
  schedule: demoSchedule,
  services: [
    { id: serviceIds.corte, businessId: DEMO_BUSINESS_ID, name: 'Corte de Cabelo', durationMinutes: 30, price: 50 },
    { id: serviceIds.barba, businessId: DEMO_BUSINESS_ID, name: 'Barba Completa', durationMinutes: 20, price: 30 },
    { id: serviceIds.manicure, businessId: DEMO_BUSINESS_ID, name: 'Manicure', durationMinutes: 45, price: 40 },
    { id: serviceIds.pedicure, businessId: DEMO_BUSINESS_ID, name: 'Pedicure', durationMinutes: 50, price: 45 },
    { id: serviceIds.sobrancelha, businessId: DEMO_BUSINESS_ID, name: 'Design de Sobrancelha', durationMinutes: 25, price: 35 },
    { id: serviceIds.hidratacao, businessId: DEMO_BUSINESS_ID, name: 'Hidratação Capilar', durationMinutes: 60, price: 80 },
  ],
};

// ========== Demo Clients ==========
export const demoClients: Client[] = [
  { id: 'cli_001', businessId: DEMO_BUSINESS_ID, name: 'Ana Paula Santos', phone: '11987654321', email: 'ana.paula@email.com' },
  { id: 'cli_002', businessId: DEMO_BUSINESS_ID, name: 'Carlos Eduardo Lima', phone: '11976543210', email: 'carlos.lima@email.com' },
  { id: 'cli_003', businessId: DEMO_BUSINESS_ID, name: 'Juliana Ferreira', phone: '11965432109', email: 'juliana.f@email.com' },
  { id: 'cli_004', businessId: DEMO_BUSINESS_ID, name: 'Roberto Almeida', phone: '11954321098' },
  { id: 'cli_005', businessId: DEMO_BUSINESS_ID, name: 'Fernanda Costa', phone: '11943210987', email: 'fernanda.costa@email.com' },
  { id: 'cli_006', businessId: DEMO_BUSINESS_ID, name: 'Lucas Mendes', phone: '11932109876' },
  { id: 'cli_007', businessId: DEMO_BUSINESS_ID, name: 'Patrícia Rocha', phone: '11921098765', email: 'patricia.r@email.com' },
  { id: 'cli_008', businessId: DEMO_BUSINESS_ID, name: 'Thiago Barbosa', phone: '11910987654' },
];

// ========== Demo Appointments ==========

function getDateStr(daysFromToday: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromToday);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function makeAppointment(
  clientId: string,
  serviceId: string,
  daysFromToday: number,
  startTime: string,
  durationMinutes: number,
  status: Appointment['status'],
  notes?: string
): Appointment {
  const [h, m] = startTime.split(':').map(Number);
  const endMinutes = h * 60 + m + durationMinutes;
  const endTime = `${String(Math.floor(endMinutes / 60)).padStart(2, '0')}:${String(endMinutes % 60).padStart(2, '0')}`;

  return {
    id: generateId(),
    businessId: DEMO_BUSINESS_ID,
    clientId,
    serviceId,
    date: getDateStr(daysFromToday),
    startTime,
    endTime,
    status,
    notes,
    createdAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
  };
}

export function generateDemoAppointments(): Appointment[] {
  return [
    // === Ontem (passados) ===
    makeAppointment('cli_001', serviceIds.corte, -1, '09:00', 30, 'concluido'),
    makeAppointment('cli_002', serviceIds.barba, -1, '09:40', 20, 'concluido'),
    makeAppointment('cli_003', serviceIds.manicure, -1, '10:10', 45, 'concluido'),
    makeAppointment('cli_004', serviceIds.sobrancelha, -1, '11:05', 25, 'nao_compareceu', 'Cliente não atendeu telefone'),
    makeAppointment('cli_005', serviceIds.hidratacao, -1, '14:00', 60, 'concluido'),
    makeAppointment('cli_006', serviceIds.corte, -1, '15:10', 30, 'cancelado'),

    // === Hoje ===
    makeAppointment('cli_007', serviceIds.corte, 0, '08:00', 30, 'concluido'),
    makeAppointment('cli_001', serviceIds.manicure, 0, '08:40', 45, 'confirmado'),
    makeAppointment('cli_008', serviceIds.barba, 0, '09:35', 20, 'confirmado'),
    makeAppointment('cli_003', serviceIds.sobrancelha, 0, '10:05', 25, 'agendado'),
    makeAppointment('cli_005', serviceIds.corte, 0, '10:40', 30, 'agendado'),
    makeAppointment('cli_002', serviceIds.hidratacao, 0, '11:20', 60, 'agendado'),
    makeAppointment('cli_004', serviceIds.pedicure, 0, '14:00', 50, 'agendado'),
    makeAppointment('cli_006', serviceIds.manicure, 0, '15:00', 45, 'agendado'),

    // === Amanhã ===
    makeAppointment('cli_001', serviceIds.sobrancelha, 1, '08:00', 25, 'agendado'),
    makeAppointment('cli_003', serviceIds.corte, 1, '08:35', 30, 'confirmado'),
    makeAppointment('cli_005', serviceIds.barba, 1, '09:15', 20, 'agendado'),
    makeAppointment('cli_007', serviceIds.hidratacao, 1, '10:00', 60, 'agendado'),
    makeAppointment('cli_002', serviceIds.pedicure, 1, '11:10', 50, 'agendado'),
    makeAppointment('cli_008', serviceIds.manicure, 1, '14:00', 45, 'agendado'),

    // === Depois de amanhã ===
    makeAppointment('cli_004', serviceIds.corte, 2, '09:00', 30, 'agendado'),
    makeAppointment('cli_006', serviceIds.sobrancelha, 2, '10:00', 25, 'agendado'),
    makeAppointment('cli_001', serviceIds.hidratacao, 2, '11:00', 60, 'agendado'),

    // === Passados (3-5 dias atrás) ===
    makeAppointment('cli_002', serviceIds.corte, -3, '10:00', 30, 'concluido'),
    makeAppointment('cli_005', serviceIds.manicure, -3, '11:00', 45, 'concluido'),
    makeAppointment('cli_007', serviceIds.barba, -3, '14:00', 20, 'concluido'),
    makeAppointment('cli_003', serviceIds.pedicure, -4, '09:00', 50, 'concluido'),
    makeAppointment('cli_001', serviceIds.sobrancelha, -4, '10:00', 25, 'nao_compareceu'),
    makeAppointment('cli_008', serviceIds.hidratacao, -5, '08:00', 60, 'concluido'),
    makeAppointment('cli_006', serviceIds.corte, -5, '09:10', 30, 'cancelado'),
  ];
}

// ========== Seed Function ==========

export function seedDemoData(): boolean {
  const KEY_PREFIX = 'agendapro_';

  // Check if demo data already exists
  const existingOwners = localStorage.getItem(`${KEY_PREFIX}owners`);
  if (existingOwners) {
    const owners = JSON.parse(existingOwners);
    if (owners.some((o: Owner) => o.id === DEMO_OWNER_ID)) {
      return false; // Already seeded
    }
  }

  // Seed owners
  const owners = existingOwners ? JSON.parse(existingOwners) : [];
  owners.push(demoOwner);
  localStorage.setItem(`${KEY_PREFIX}owners`, JSON.stringify(owners));

  // Seed business
  const existingBiz = localStorage.getItem(`${KEY_PREFIX}businesses`);
  const businesses = existingBiz ? JSON.parse(existingBiz) : [];
  businesses.push(demoBusiness);
  localStorage.setItem(`${KEY_PREFIX}businesses`, JSON.stringify(businesses));

  // Seed clients
  const existingClients = localStorage.getItem(`${KEY_PREFIX}clients`);
  const clients = existingClients ? JSON.parse(existingClients) : [];
  demoClients.forEach((c) => {
    if (!clients.some((ec: Client) => ec.id === c.id)) {
      clients.push(c);
    }
  });
  localStorage.setItem(`${KEY_PREFIX}clients`, JSON.stringify(clients));

  // Seed appointments
  const existingApts = localStorage.getItem(`${KEY_PREFIX}appointments`);
  const appointments = existingApts ? JSON.parse(existingApts) : [];
  const demoAppointments = generateDemoAppointments();
  appointments.push(...demoAppointments);
  localStorage.setItem(`${KEY_PREFIX}appointments`, JSON.stringify(appointments));

  return true;
}

export function clearDemoData(): void {
  const KEY_PREFIX = 'agendapro_';
  ['owners', 'businesses', 'clients', 'appointments', 'session'].forEach((key) => {
    localStorage.removeItem(`${KEY_PREFIX}${key}`);
  });
}
