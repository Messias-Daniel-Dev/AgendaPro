import { createClient } from '@supabase/supabase-js';
import { v4 as uuidv4 } from 'uuid';

const supabaseUrl = 'https://lgyaeoiuxihmutrwwlmm.supabase.co';
const supabaseKey = 'sb_publishable_aFNTKSi70GFFcBfL5IS-0w_KeZ2zulG';
const supabase = createClient(supabaseUrl, supabaseKey);

const DEMO_OWNER_ID = uuidv4();
const DEMO_BUSINESS_ID = 'demo-business-' + Date.now();

const demoOwner = {
  id: DEMO_OWNER_ID,
  name: 'Maria Oliveira',
  email: 'demo@agendapro.com',
  password_hash: 'demo123',
  business_id: DEMO_BUSINESS_ID,
};

const demoBusiness = {
  id: DEMO_BUSINESS_ID,
  owner_id: DEMO_OWNER_ID,
  name: 'Studio Beauty Maria',
  public_slug: 'studio-beauty-maria',
  interval_minutes: 10,
  schedule: [
    { dayOfWeek: 0, startTime: '09:00', endTime: '14:00', enabled: false },
    { dayOfWeek: 1, startTime: '08:00', endTime: '19:00', enabled: true },
    { dayOfWeek: 2, startTime: '08:00', endTime: '19:00', enabled: true },
    { dayOfWeek: 3, startTime: '08:00', endTime: '19:00', enabled: true },
    { dayOfWeek: 4, startTime: '08:00', endTime: '19:00', enabled: true },
    { dayOfWeek: 5, startTime: '08:00', endTime: '19:00', enabled: true },
    { dayOfWeek: 6, startTime: '08:00', endTime: '14:00', enabled: true },
  ],
};

const services = [
  { id: uuidv4(), name: 'Corte de Cabelo', duration: 30 },
  { id: uuidv4(), name: 'Barba Completa', duration: 20 },
  { id: uuidv4(), name: 'Manicure', duration: 45 },
  { id: uuidv4(), name: 'Pedicure', duration: 50 },
  { id: uuidv4(), name: 'Design de Sobrancelha', duration: 25 },
  { id: uuidv4(), name: 'Hidratação Capilar', duration: 60 },
];

const demoServices = services.map(s => ({
  id: s.id,
  business_id: DEMO_BUSINESS_ID,
  name: s.name,
  duration_minutes: s.duration,
}));

const clients = [
  { id: uuidv4(), name: 'Ana Paula Santos', phone: '11987654321', email: 'ana.paula@email.com' },
  { id: uuidv4(), name: 'Carlos Eduardo Lima', phone: '11976543210', email: 'carlos.lima@email.com' },
  { id: uuidv4(), name: 'Juliana Ferreira', phone: '11965432109', email: 'juliana.f@email.com' },
  { id: uuidv4(), name: 'Roberto Almeida', phone: '11954321098', email: null },
  { id: uuidv4(), name: 'Fernanda Costa', phone: '11943210987', email: 'fernanda.costa@email.com' },
];

function getDateStr(daysFromToday) {
  const d = new Date();
  d.setDate(d.getDate() + daysFromToday);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function makeApt(clientObj, serviceObj, days, startTime, status) {
  const [h, m] = startTime.split(':').map(Number);
  const endMinutes = h * 60 + m + serviceObj.duration;
  const endTime = `${String(Math.floor(endMinutes / 60)).padStart(2, '0')}:${String(endMinutes % 60).padStart(2, '0')}`;
  
  return {
    id: uuidv4(),
    business_id: DEMO_BUSINESS_ID,
    client_id: clientObj.id,
    service_id: serviceObj.id,
    date: getDateStr(days),
    start_time: startTime,
    end_time: endTime,
    status: status
  };
}

const appointments = [
  makeApt(clients[0], services[0], -1, '09:00', 'concluido'),
  makeApt(clients[1], services[1], -1, '09:40', 'concluido'),
  makeApt(clients[2], services[2], 0, '08:00', 'concluido'),
  makeApt(clients[3], services[3], 0, '10:00', 'agendado'),
  makeApt(clients[4], services[4], 0, '14:00', 'agendado'),
  makeApt(clients[0], services[2], 1, '09:00', 'confirmado'),
  makeApt(clients[1], services[0], 1, '10:30', 'agendado'),
  makeApt(clients[2], services[1], 2, '14:00', 'agendado'),
];

async function seed() {
  console.log('Inserting owner...');
  let res = await supabase.from('owners').insert(demoOwner);
  if (res.error) return console.error('Owner error:', res.error);

  console.log('Inserting business...');
  res = await supabase.from('businesses').insert(demoBusiness);
  if (res.error) return console.error('Business error:', res.error);

  console.log('Inserting services...');
  res = await supabase.from('services').insert(demoServices);
  if (res.error) return console.error('Services error:', res.error);

  console.log('Inserting clients...');
  res = await supabase.from('clients').insert(clients);
  if (res.error) return console.error('Clients error:', res.error);

  console.log('Inserting appointments...');
  res = await supabase.from('appointments').insert(appointments);
  if (res.error) return console.error('Appointments error:', res.error);

  console.log('✅ Demo data successfully seeded to Supabase!');
}

seed();
