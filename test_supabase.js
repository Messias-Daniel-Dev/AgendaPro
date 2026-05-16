import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://lgyaeoiuxihmutrwwlmm.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxneWFlb2l1eGlobXV0cnd3bG1tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MTU4NjMyOTYsImV4cCI6MjAzMTQzOTI5Nn0.This_is_not_the_real_anon_key_but_we_will_read_it_from_env'
);
