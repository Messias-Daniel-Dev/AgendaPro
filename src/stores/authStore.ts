import { create } from 'zustand';
import { authService } from '../services/authService';
import type { Owner } from '../types';
import { demoOwner } from '../utils/seedData';

interface AuthState {
  currentOwner: Owner | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isDemo: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (name: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  loadSession: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  currentOwner: null,
  isAuthenticated: false,
  isLoading: true,
  isDemo: false,

  loadSession: async () => {
    set({ isLoading: true });
    const session = await authService.getSession();
    
    if (session?.user) {
      const owner = await authService.getProfile(session.user.id);
      
      if (owner) {
        set({ currentOwner: owner, isAuthenticated: true, isDemo: false });
      } else {
        // PERMITIR SESSÃO DEMO APENAS SE EXPLICITAMENTE DESEJADO
        // Por enquanto, vamos manter como erro se não houver perfil
        set({ currentOwner: null, isAuthenticated: false, isDemo: false });
      }
    } else {
      // DEFAULT: NO SESSION (User must login)
      // Se quiser habilitar modo demo por padrão em dev, pode usar VITE_DEV_MODE
      set({ 
        currentOwner: null, 
        isAuthenticated: false,
        isDemo: false 
      });
    }
    set({ isLoading: false });
  },

  login: async (email, password) => {
    const { data, error } = await authService.signIn(email, password);
    if (error) return { success: false, error: error.message };

    const owner = await authService.getProfile(data.user.id);

    if (owner) {
      set({ currentOwner: owner, isAuthenticated: true });
      return { success: true };
    }
    return { success: false, error: 'Perfil não encontrado.' };
  },

  register: async (name, email, password) => {
    const { data, error } = await authService.signUp(email, password);
    if (error) return { success: false, error: error.message };
    if (!data.user) return { success: false, error: 'Erro ao criar usuário.' };

    const success = await authService.createProfile(data.user.id, name, email);
    if (!success) return { success: false, error: 'Erro ao criar perfil.' };

    const owner = await authService.getProfile(data.user.id);
    set({ currentOwner: owner, isAuthenticated: true });
    return { success: true };
  },

  logout: async () => {
    await authService.signOut();
    set({ currentOwner: null, isAuthenticated: false });
  },
}));
