-- ========================================================
-- AgendaPro - Booking Engine (Fase 2)
-- ========================================================

-- Motor de Agendamento Seguro (E2.1/E2.2)
-- Garante que não haja sobreposição de horários no momento da inserção.

CREATE OR REPLACE FUNCTION public.safe_create_appointment(
    p_business_id UUID,
    p_client_id UUID,
    p_service_id UUID,
    p_date DATE,
    p_start_time TIME,
    p_end_time TIME,
    p_notes TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_overlap_count INTEGER;
    v_appointment_id UUID;
BEGIN
    -- 1. Verifica concorrência
    -- O operador OVERLAPS em Postgres funciona para (start, end)
    -- Nota: OVERLAPS considera [start, end), ou seja, se um termina exatamente quando o outro começa, não há overlap.
    
    SELECT COUNT(*)
    INTO v_overlap_count
    FROM public.appointments
    WHERE business_id = p_business_id
      AND date = p_date
      AND status NOT IN ('cancelado')
      AND (
        (p_start_time, p_end_time) OVERLAPS (start_time, end_time)
      );

    IF v_overlap_count > 0 THEN
        RETURN jsonb_build_object('success', false, 'error', 'CONFLITO: Este horário acabou de ser ocupado por outro cliente.');
    END IF;

    -- 2. Insere o agendamento
    INSERT INTO public.appointments (
        business_id, client_id, service_id, date, start_time, end_time, status, notes
    )
    VALUES (
        p_business_id, p_client_id, p_service_id, p_date, p_start_time, p_end_time, 'agendado', p_notes
    )
    RETURNING id INTO v_appointment_id;

    RETURN jsonb_build_object('success', true, 'id', v_appointment_id);
END;
$$;

-- Grant access to authenticated and anon (since public booking uses anon)
GRANT EXECUTE ON FUNCTION public.safe_create_appointment TO authenticated, anon;
