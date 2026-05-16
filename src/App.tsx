// ========================================
// AgendaPro - App Router
// ========================================

import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore, useBusinessStore, useAppointmentsStore } from './stores';
import { ToastContainer } from './components/ui/Toast';

import Login from './pages/Login';
import Register from './pages/Register';
import Onboarding from './pages/Onboarding';
import DashboardLayout from './pages/DashboardLayout';
import DashboardHome from './pages/DashboardHome';
import CalendarPage from './pages/CalendarPage';
import AppointmentsPage from './pages/AppointmentsPage';
import SettingsPage from './pages/SettingsPage';
import PublicBooking from './pages/PublicBooking';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuthStore();
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function AppInitializer({ children }: { children: React.ReactNode }) {
  const { loadSession, currentOwner } = useAuthStore();
  const loadBusinessData = useBusinessStore((s) => s.loadBusinessData);
  const loadAppointments = useAppointmentsStore((s) => s.loadAppointments);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  useEffect(() => {
    if (currentOwner) {
      loadBusinessData(currentOwner.id);
    }
  }, [currentOwner, loadBusinessData]);

  const businessId = useBusinessStore(s => s.business?.id);
  const subscribeToAppointments = useAppointmentsStore(s => s.subscribeToAppointments);

  useEffect(() => {
    if (businessId) {
      loadAppointments(businessId);
      
      // Ativa sincronização Realtime
      const unsubscribe = subscribeToAppointments(businessId);
      return () => unsubscribe();
    }
  }, [businessId, loadAppointments, subscribeToAppointments]);

  return <>{children}</>;
}

export default function App() {
  return (
    <BrowserRouter>
      <AppInitializer>
        <ToastContainer />
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/agendar/:slug" element={<PublicBooking />} />

          {/* Protected Routes */}
          <Route
            path="/onboarding"
            element={
              <ProtectedRoute>
                <Onboarding />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<DashboardHome />} />
            <Route path="calendario" element={<CalendarPage />} />
            <Route path="agendamentos" element={<AppointmentsPage />} />
            <Route path="configuracoes" element={<SettingsPage />} />
          </Route>

          {/* Redirect */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AppInitializer>
    </BrowserRouter>
  );
}
