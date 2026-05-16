-- ========================================================
-- AgendaPro - Minimal MVP Schema
-- ========================================================

-- 1. Owners (Vínculo com Supabase Auth)
CREATE TABLE IF NOT EXISTS public.owners (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now())
);

-- 2. Business
CREATE TABLE IF NOT EXISTS public.businesses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID REFERENCES public.owners(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    public_slug TEXT UNIQUE NOT NULL,
    interval_minutes INTEGER DEFAULT 15,
    schedule_json JSONB NOT NULL DEFAULT '[]'::jsonb,
    
    -- Campos extras para futuras integrações
    webhook_url TEXT,
    msg_confirmation TEXT,
    msg_reminder TEXT,
    google_refresh_token TEXT,
    sync_google_enabled BOOLEAN DEFAULT false,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now())
);

-- 3. Services
CREATE TABLE IF NOT EXISTS public.services (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_id UUID REFERENCES public.businesses(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    duration_minutes INTEGER NOT NULL DEFAULT 30,
    price NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now())
);

-- 4. Clients
CREATE TABLE IF NOT EXISTS public.clients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_id UUID REFERENCES public.businesses(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now()),
    UNIQUE(business_id, phone)
);

-- 5. Appointments
CREATE TABLE IF NOT EXISTS public.appointments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_id UUID REFERENCES public.businesses(id) ON DELETE CASCADE,
    client_id UUID REFERENCES public.clients(id) ON DELETE CASCADE,
    service_id UUID REFERENCES public.services(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    status TEXT NOT NULL DEFAULT 'agendado' CHECK (status IN ('agendado', 'confirmado', 'concluido', 'cancelado', 'nao_compareceu')),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now())
);

-- ========================================================
-- RLS (Row Level Security)
-- ========================================================

ALTER TABLE public.owners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;

-- Políticas de acesso
CREATE POLICY "Dono pode ver seu próprio perfil" ON public.owners FOR ALL USING (auth.uid() = id);
CREATE POLICY "Dono pode gerenciar seu negócio" ON public.businesses FOR ALL USING (auth.uid() = owner_id);
CREATE POLICY "Dono pode gerenciar seus serviços" ON public.services FOR ALL USING (
    business_id IN (SELECT id FROM public.businesses WHERE owner_id = auth.uid())
);
CREATE POLICY "Dono pode gerenciar seus clientes" ON public.clients FOR ALL USING (
    business_id IN (SELECT id FROM public.businesses WHERE owner_id = auth.uid())
);
CREATE POLICY "Dono pode gerenciar seus agendamentos" ON public.appointments FOR ALL USING (
    business_id IN (SELECT id FROM public.businesses WHERE owner_id = auth.uid())
);

-- Acesso Público (Página de Agendamento)
CREATE POLICY "Público pode ver dados do negócio" ON public.businesses FOR SELECT USING (true);
CREATE POLICY "Público pode ver serviços" ON public.services FOR SELECT USING (true);
CREATE POLICY "Público pode se cadastrar como cliente" ON public.clients FOR INSERT WITH CHECK (true);
CREATE POLICY "Público pode criar agendamento" ON public.appointments FOR INSERT WITH CHECK (true);
