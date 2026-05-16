import { supabase } from '../lib/supabase';
import type { Owner } from '../types';

export const authService = {
  async getSession(): Promise<any> {
    const { data } = await supabase.auth.getSession();
    return data.session;
  },

  async getProfile(userId: string): Promise<Owner | null> {
    const { data } = await supabase
      .from('owners')
      .select('*')
      .eq('id', userId)
      .single();
    return data;
  },

  async signIn(email: string, password: string): Promise<{ data: any; error: any }> {
    return await supabase.auth.signInWithPassword({ email, password });
  },

  async signUp(email: string, password: string): Promise<{ data: any; error: any }> {
    return await supabase.auth.signUp({ email, password });
  },

  async createProfile(id: string, name: string, email: string): Promise<boolean> {
    const { error } = await supabase.from('owners').insert({ id, name, email });
    return !error;
  },

  async signOut(): Promise<void> {
    await supabase.auth.signOut();
  }
};
