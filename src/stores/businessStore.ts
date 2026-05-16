import { create } from 'zustand';
import type { Business, Service } from '../types';
import { demoBusiness } from '../utils/seedData';
import { toast } from '../components/ui/Toast';
import { useAuthStore } from './authStore';
import { businessService } from '../services/businessService';

interface BusinessState {
  business: Business | null;
  services: Service[];
  isLoading: boolean;
  loadBusinessData: (ownerId: string) => Promise<void>;
  loadPublicBusiness: (slug: string) => Promise<{ business: Business; services: Service[] } | null>;
  createBusiness: (name: string, slug: string) => Promise<boolean>;
  updateBusiness: (updates: Partial<Business>) => Promise<void>;
  addService: (service: Omit<Service, 'id'>) => Promise<void>;
  updateService: (id: string, updates: Partial<Service>) => Promise<void>;
  removeService: (id: string) => Promise<void>;
  connectGoogle: () => Promise<void>;
  disconnectGoogle: () => Promise<void>;
}

export const useBusinessStore = create<BusinessState>((set, get) => ({
  business: null,
  services: [],
  isLoading: false,

  loadBusinessData: async (ownerId) => {
    set({ isLoading: true });
    const data = await businessService.getByOwnerId(ownerId);

    if (data) {
      set({ 
        business: data.business,
        services: data.services
      });
    } else {
      set({ 
        business: null,
        services: []
      });
    }
    set({ isLoading: false });
  },

  loadPublicBusiness: async (slug) => {
    return await businessService.getBySlug(slug);
  },

  createBusiness: async (name, slug) => {
    const { currentOwner } = useAuthStore.getState();
    if (!currentOwner) return false;

    const newBusiness = await businessService.create(name, slug, currentOwner.id);
    if (!newBusiness) return false;

    await get().loadBusinessData(currentOwner.id);
    return true;
  },

  updateBusiness: async (updates) => {
    const { business } = get();
    if (!business) return;

    const success = await businessService.update(business.id, updates);
    if (success) {
      set({ business: { ...business, ...updates } });
    }
  },

  addService: async (service) => {
    const newService = await businessService.addService(service);
    if (newService) {
      set(state => {
        const services = [...state.services, newService];
        return {
          services,
          business: state.business ? { ...state.business, services } : state.business,
        };
      });
    }
  },

  updateService: async (id, updates) => {
    const success = await businessService.updateService(id, updates);
    if (success) {
      set(state => ({
        services: state.services.map(s => s.id === id ? { ...s, ...updates } : s),
        business: state.business
          ? {
              ...state.business,
              services: state.business.services.map(s => s.id === id ? { ...s, ...updates } : s),
            }
          : state.business,
      }));
    }
  },

  removeService: async (id) => {
    const success = await businessService.removeService(id);
    if (success) {
      set(state => ({
        services: state.services.filter(s => s.id !== id),
        business: state.business
          ? {
              ...state.business,
              services: state.business.services.filter(s => s.id !== id),
            }
          : state.business,
      }));
    }
  },

  connectGoogle: async () => {
    const mockToken = 'mock_google_refresh_token_' + Math.random().toString(36).substring(7);
    const { business } = get();
    if (!business) return;

    await get().updateBusiness({ 
      googleRefreshToken: mockToken,
      syncGoogleEnabled: true 
    });
    toast('Google Agenda conectado com sucesso!');
  },

  disconnectGoogle: async () => {
    const { business } = get();
    if (!business) return;

    await get().updateBusiness({ 
      googleRefreshToken: undefined,
      syncGoogleEnabled: false 
    });
    toast('Google Agenda desconectado.');
  }
}));
