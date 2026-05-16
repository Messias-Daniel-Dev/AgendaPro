-- ========================================
-- AgendaPro - Supabase Schema
-- ========================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Owners Table
CREATE TABLE public.owners (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  business_id TEXT UNIQUE NOT NULL, -- Logical reference to business
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now())
);

-- 2. Businesses Table
CREATE TABLE public.businesses (
  id TEXT PRIMARY KEY,
  owner_id UUID REFERENCES public.owners(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  public_slug TEXT UNIQUE NOT NULL,
  interval_minutes INTEGER DEFAULT 10,
  schedule JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now())
);

-- 3. Services Table
CREATE TABLE public.services (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  business_id TEXT REFERENCES public.businesses(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  duration_minutes INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now())
);

-- 4. Clients Table
CREATE TABLE public.clients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now()),
  UNIQUE(phone)
);

-- 5. Appointments Table
CREATE TABLE public.appointments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  business_id TEXT REFERENCES public.businesses(id) ON DELETE CASCADE,
  client_id UUID REFERENCES public.clients(id) ON DELETE CASCADE,
  service_id UUID REFERENCES public.services(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('agendado', 'confirmado', 'concluido', 'cancelado', 'nao_compareceu')),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now())
);

-- Indexes for performance
CREATE INDEX idx_appointments_business_date ON public.appointments(business_id, date);
CREATE INDEX idx_appointments_client ON public.appointments(client_id);
CREATE INDEX idx_services_business ON public.services(business_id);
CREATE INDEX idx_businesses_slug ON public.businesses(public_slug);

-- Setup Row Level Security (RLS) - Basic Setup for MVP
ALTER TABLE public.owners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;

-- Temporary MVP Policies (Open for Demo, restrict in Production)
CREATE POLICY "Enable all for MVP" ON public.owners FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all for MVP" ON public.businesses FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all for MVP" ON public.services FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all for MVP" ON public.clients FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all for MVP" ON public.appointments FOR ALL USING (true) WITH CHECK (true);

-- Enable Realtime for appointments
BEGIN;
  DROP PUBLICATION IF EXISTS supabase_realtime;
  CREATE PUBLICATION supabase_realtime FOR TABLE public.appointments;
COMMIT;
