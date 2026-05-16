// ========================================
// AgendaPro - Login Page
// ========================================

import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore, useBusinessStore } from '../stores';
import { Calendar, Eye, EyeOff, ArrowRight, Zap } from 'lucide-react';
import { toast } from '../components/ui/Toast';
import { tracker } from '../services/trackingService';

export default function Login() {
  const navigate = useNavigate();
  const login = useAuthStore((s) => s.login);
  const register = useAuthStore((s) => s.register);
  const createBusiness = useBusinessStore((s) => s.createBusiness);
  const currentOwner = useAuthStore((s) => s.currentOwner);
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    const { success, error } = await login(email, password);
    
    if (success) {
      tracker.track('user_login', { method: 'email', email });
      // Identify user for tracking
      const owner = useAuthStore.getState().currentOwner;
      if (owner) tracker.identify(owner.id, { email: owner.email, name: owner.name });
      
      toast('Bem-vindo de volta!');
      navigate('/dashboard');
    } else {
      toast(error || 'E-mail ou senha incorretos.', 'error');
    }
    setLoading(false);
  };

  const handleDemoLogin = async () => {
    setLoading(true);
    const demoEmail = 'demo2@agendapro.com';
    const demoPass = 'demo123456';
    
    let { success, error } = await login(demoEmail, demoPass);
    
    if (!success) {
      // Tenta criar a conta demo se não existir
      const reg = await register('Usuário Demo', demoEmail, demoPass);
      if (reg.success) {
        await createBusiness('Clínica Demo', 'clinica-demo');
        success = true;
      } else {
        error = reg.error;
      }
    }
    
    if (success) {
      tracker.track('user_login', { method: 'demo', email: demoEmail });
      const owner = useAuthStore.getState().currentOwner;
      if (owner) tracker.identify(owner.id, { email: owner.email, name: owner.name, is_demo: true });
      
      toast('Acesso Demo realizado!');
      navigate('/dashboard');
    } else {
      toast(error || 'Falha ao acessar conta demo', 'error');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/50">
      {/* Decorative elements */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-primary-200/30 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-indigo-200/20 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <div className="text-center mb-8 animate-fade-in">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-600 to-primary-700 shadow-lg shadow-primary-500/30 mb-4">
            <Calendar className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">
            Agenda<span className="text-primary-600">Pro</span>
          </h1>
          <p className="text-sm text-gray-500 mt-1">Gerencie seus agendamentos com facilidade</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-xl shadow-gray-200/50 border border-gray-100 p-8 animate-slide-up">
          <h2 className="text-xl font-semibold text-gray-900 mb-1">Entrar na sua conta</h2>
          <p className="text-sm text-gray-500 mb-6">
            Acesse o painel de gerenciamento do seu negócio
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium text-gray-700 mb-1.5">
                E-mail
              </label>
              <input
                id="login-email"
                type="email"
                className="input-base"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div>
              <label htmlFor="login-password" className="block text-sm font-medium text-gray-700 mb-1.5">
                Senha
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  className="input-base pr-12"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-gray-400 hover:text-gray-600 transition-colors"
                  aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn-primary w-full text-sm"
              disabled={loading}
              id="login-submit"
            >
              {loading ? (
                <span className="animate-pulse-soft">Entrando...</span>
              ) : (
                <>
                  Entrar
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
            
            <div className="relative flex items-center justify-center my-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200"></div>
              </div>
              <div className="relative bg-white px-4 text-xs text-gray-400 uppercase tracking-wider">
                ou
              </div>
            </div>

            <button
              type="button"
              onClick={handleDemoLogin}
              disabled={loading}
              className="w-full py-2.5 px-4 bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200 rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-2"
            >
              <Zap className="w-4 h-4 text-amber-500" />
              Acessar Conta Demo
            </button>
          </form>

          <div className="mt-4 pt-4 border-t border-gray-100 text-center">
            <p className="text-sm text-gray-500">
              Ainda não tem conta?{' '}
              <Link
                to="/register"
                className="text-primary-600 font-medium hover:text-primary-700 transition-colors"
              >
                Criar conta grátis
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
