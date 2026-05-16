import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://lgyaeoiuxihmutrwwlmm.supabase.co',
  'sb_publishable_aFNTKSi70GFFcBfL5IS-0w_KeZ2zulG'
);

async function test() {
  const { data, error } = await supabase.auth.signUp({
    email: 'test' + Date.now() + '@agendapro.com',
    password: 'password1234'
  });
  console.log('SignUp Error:', error);
  console.log('SignUp Data:', data);
}

test();
