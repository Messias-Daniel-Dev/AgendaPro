import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://lgyaeoiuxihmutrwwlmm.supabase.co',
  'sb_publishable_aFNTKSi70GFFcBfL5IS-0w_KeZ2zulG'
);

async function audit() {
  console.log('--- Auditoria Supabase ---');
  
  // Teste 1: Conexão básica (Select público)
  const { data: bData, error: bError } = await supabase.from('businesses').select('count');
  console.log('Teste 1 (Read Public):', bError ? 'FALHA: ' + bError.message : 'OK');
  
  // Teste 2: Estado do Provider de Email
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email: 'audit_' + Math.random().toString(36).substring(7) + '@test.com',
    password: 'password123'
  });
  console.log('Teste 2 (SignUp):', authError ? 'FALHA: ' + authError.message : 'OK (Provider Ativo)');

  if (authError && authError.message.includes('disabled')) {
    console.log('>>> Diagnóstico: O cadastro por e-mail está DESATIVADO no painel do Supabase.');
  }
}

audit();
