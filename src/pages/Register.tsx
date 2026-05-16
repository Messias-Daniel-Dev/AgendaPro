// ========================================
// AgendaPro - Register Page
// ========================================

import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore, useBusinessStore } from '../stores';
import { Calendar, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { toast } from '../components/ui/Toast';
import { generateSlug } from '../utils/helpers';

export default function Register() {
  const navigate = useNavigate();
  const register = useAuthStore((s) => s.register);
  const createBusiness = useBusinessStore((s) => s.createBusiness);
  const [form, setForm] = useState({
    ownerName: '',
    email: '',
    password: '',
    businessName: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { success, error } = await register(form.ownerName, form.email, form.password);
    
    if (!success) {
      toast(error || 'Erro ao criar conta.', 'error');
      setLoading(false);
      return;
    }

    // Criar o negócio inicial com um slug gerado
    const slug = generateSlug(form.businessName);
    const businessCreated = await createBusiness(form.businessName, slug);
    
    if (businessCreated) {
      toast('Conta criada com sucesso! 🎉');
      navigate('/onboarding');
    } else {
      toast('Conta criada, mas erro ao configurar negócio. Tente configurar no painel.', 'error');
      navigate('/dashboard');
    }
    
    setLoading(false);
  };

  const updateField = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/50">
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-primary-200/30 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-indigo-200/20 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8 animate-fade-in">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-600 to-primary-700 shadow-lg shadow-primary-500/30 mb-4">
            <Calendar className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">
            Agenda<span className="text-primary-600">Pro</span>
          </h1>
          <p className="text-sm text-gray-500 mt-1">Crie sua conta e organize seus agendamentos</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl shadow-gray-200/50 border border-gray-100 p-8 animate-slide-up">
          <h2 className="text-xl font-semibold text-gray-900 mb-1">Criar conta</h2>
          <p className="text-sm text-gray-500 mb-6">
            Preencha os dados para começar
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="reg-name" className="block text-sm font-medium text-gray-700 mb-1.5">
                Seu nome
              </label>
              <input
                id="reg-name"
                type="text"
                className="input-base"
                placeholder="Maria Silva"
                value={form.ownerName}
                onChange={(e) => updateField('ownerName', e.target.value)}
                required
              />
            </div>

            <div>
              <label htmlFor="reg-business" className="block text-sm font-medium text-gray-700 mb-1.5">
                Nome do negócio
              </label>
              <input
                id="reg-business"
                type="text"
                className="input-base"
                placeholder="Studio Beauty"
                value={form.businessName}
                onChange={(e) => updateField('businessName', e.target.value)}
                required
              />
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-sm font-medium text-gray-700 mb-1.5">
                E-mail
              </label>
              <input
                id="reg-email"
                type="email"
                className="input-base"
                placeholder="seu@email.com"
                value={form.email}
                onChange={(e) => updateField('email', e.target.value)}
                required
              />
            </div>

            <div>
              <label htmlFor="reg-password" className="block text-sm font-medium text-gray-700 mb-1.5">
                Senha
              </label>
              <div className="relative">
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  className="input-base pr-12"
                  placeholder="Mínimo 6 caracteres"
                  value={form.password}
                  onChange={(e) => updateField('password', e.target.value)}
                  minLength={6}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn-primary w-full text-sm"
              disabled={loading}
              id="register-submit"
            >
              {loading ? (
                <span className="animate-pulse-soft">Criando conta...</span>
              ) : (
                <>
                  Criar conta grátis
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-gray-100 text-center">
            <p className="text-sm text-gray-500">
              Já tem conta?{' '}
              <Link
                to="/login"
                className="text-primary-600 font-medium hover:text-primary-700 transition-colors"
              >
                Entrar
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
