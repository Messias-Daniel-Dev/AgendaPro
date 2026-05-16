import { createClient } from '@supabase/supabase-js';

// TODO: Adicione a URL e a Key do seu projeto Supabase aqui, ou no arquivo .env
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'SUA_SUPABASE_URL_AQUI';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'SUA_SUPABASE_ANON_KEY_AQUI';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
