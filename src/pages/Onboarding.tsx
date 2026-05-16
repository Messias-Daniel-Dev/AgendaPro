// ========================================
// AgendaPro - Onboarding Page
// ========================================

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBusinessStore, useAuthStore } from '../stores';
import { DAY_NAMES } from '../types';
import type { WeekSchedule } from '../types';
import {
  Sparkles, Plus, Trash2, ArrowRight, ArrowLeft, Clock,
  Calendar, CheckCircle, Scissors
} from 'lucide-react';
import { toast } from '../components/ui/Toast';

interface ServiceDraft {
  name: string;
  duration: string;
  price: string;
}

export default function Onboarding() {
  const navigate = useNavigate();
  const owner = useAuthStore((s) => s.currentOwner);
  const business = useBusinessStore((s) => s.business);
  const addService = useBusinessStore((s) => s.addService);
  const updateBusiness = useBusinessStore((s) => s.updateBusiness);
  const loadBusinessData = useBusinessStore((s) => s.loadBusinessData);

  const [step, setStep] = useState(0);

  // Step 1: Services
  const [services, setServices] = useState<ServiceDraft[]>([
    { name: '', duration: '30', price: '0' },
  ]);

  // Step 2: Schedule
  const [schedule, setScheduleState] = useState<WeekSchedule[]>(
    business?.schedule || [
      { dayOfWeek: 0, startTime: '08:00', endTime: '18:00', enabled: false },
      { dayOfWeek: 1, startTime: '08:00', endTime: '18:00', enabled: true },
      { dayOfWeek: 2, startTime: '08:00', endTime: '18:00', enabled: true },
      { dayOfWeek: 3, startTime: '08:00', endTime: '18:00', enabled: true },
      { dayOfWeek: 4, startTime: '08:00', endTime: '18:00', enabled: true },
      { dayOfWeek: 5, startTime: '08:00', endTime: '18:00', enabled: true },
      { dayOfWeek: 6, startTime: '08:00', endTime: '13:00', enabled: true },
    ]
  );
  const [interval, setInterval] = useState('10');

  const steps = [
    { icon: Scissors, label: 'Serviços', desc: 'Cadastre seus serviços' },
    { icon: Clock, label: 'Horários', desc: 'Configure seu funcionamento' },
    { icon: Calendar, label: 'Pronto!', desc: 'Tudo configurado' },
  ];

  const addServiceDraft = () => {
    setServices((prev) => [...prev, { name: '', duration: '30', price: '0' }]);
  };

  const removeServiceDraft = (index: number) => {
    setServices((prev) => prev.filter((_, i) => i !== index));
  };

  const updateServiceDraft = (index: number, field: keyof ServiceDraft, value: string) => {
    setServices((prev) =>
      prev.map((s, i) => (i === index ? { ...s, [field]: value } : s))
    );
  };

  const toggleDay = (dayOfWeek: number) => {
    setScheduleState((prev) =>
      prev.map((s) =>
        s.dayOfWeek === dayOfWeek ? { ...s, enabled: !s.enabled } : s
      )
    );
  };

  const updateDayTime = (dayOfWeek: number, field: 'startTime' | 'endTime', value: string) => {
    setScheduleState((prev) =>
      prev.map((s) => (s.dayOfWeek === dayOfWeek ? { ...s, [field]: value } : s))
    );
  };

  const handleNext = async () => {
    if (step === 0) {
      // Validate services
      const validServices = services.filter((s) => s.name.trim());
      if (validServices.length === 0) {
        toast('Cadastre pelo menos um serviço.', 'error');
        return;
      }
      setStep(1);
    } else if (step === 1) {
      // Save everything
      if (!business || !owner) return;
      
      const validServices = services.filter((s) => s.name.trim());
      
      // Salvar os serviços na nova assinatura do store
      for (const s of validServices) {
        await addService({
          businessId: business.id,
          name: s.name.trim(),
          durationMinutes: parseInt(s.duration) || 30,
          price: parseFloat(s.price) || 0
        });
      }

      // Atualizar o business (schedule e interval)
      await updateBusiness({
        schedule: schedule,
        intervalMinutes: parseInt(interval) || 10
      });

      // Recarregar para garantir consistência
      await loadBusinessData(owner.id);
      
      setStep(2);
      toast('Configuração concluída! 🎉');
    }
  };

  const handleBack = () => {
    if (step > 0) setStep(step - 1);
  };

  const handleFinish = () => {
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/50 p-4">
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-primary-200/30 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-indigo-200/20 rounded-full blur-3xl" />
      </div>

      <div className="max-w-2xl mx-auto pt-8 relative z-10">
        {/* Header */}
        <div className="text-center mb-8 animate-fade-in">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-50 text-primary-600 text-sm font-medium mb-4">
            <Sparkles className="w-4 h-4" />
            Configuração inicial
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
            Vamos configurar o <span className="text-primary-600">{business?.name || 'seu negócio'}</span>
          </h1>
          <p className="text-gray-500 mt-2">São apenas 2 passos rápidos</p>
        </div>

        {/* Progress */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {steps.map((s, i) => (
            <div key={i} className="flex items-center gap-2">
              <div
                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-300 ${
                  i === step
                    ? 'bg-primary-600 text-white shadow-lg shadow-primary-500/25'
                    : i < step
                    ? 'bg-success-100 text-success-600'
                    : 'bg-gray-100 text-gray-400'
                }`}
              >
                {i < step ? (
                  <CheckCircle className="w-4 h-4" />
                ) : (
                  <s.icon className="w-4 h-4" />
                )}
                <span className="hidden sm:inline">{s.label}</span>
              </div>
              {i < steps.length - 1 && (
                <div
                  className={`w-8 h-0.5 rounded ${
                    i < step ? 'bg-success-400' : 'bg-gray-200'
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Content Card */}
        <div className="bg-white rounded-2xl shadow-xl shadow-gray-200/50 border border-gray-100 overflow-hidden animate-slide-up">
          {/* Step 0: Services */}
          {step === 0 && (
            <div className="p-6 md:p-8">
              <h2 className="text-lg font-semibold text-gray-900 mb-1">
                Seus serviços
              </h2>
              <p className="text-sm text-gray-500 mb-6">
                Cadastre os serviços que você oferece e a duração de cada um
              </p>

              <div className="space-y-3">
                {services.map((service, i) => (
                  <div
                    key={i}
                    className="flex flex-col sm:flex-row sm:items-center gap-3 p-3 rounded-xl bg-gray-50 border border-gray-100 animate-fade-in"
                  >
                    <div className="flex-1">
                      <input
                        type="text"
                        className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
                        placeholder="Nome do serviço (ex: Corte de cabelo)"
                        value={service.name}
                        onChange={(e) => updateServiceDraft(i, 'name', e.target.value)}
                      />
                    </div>
                    
                    <div className="flex gap-2">
                      <div className="relative w-24 flex-shrink-0">
                        <input
                          type="number"
                          className="w-full pl-6 pr-2 py-2 rounded-lg border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
                          value={service.price}
                          onChange={(e) => updateServiceDraft(i, 'price', e.target.value)}
                          min={0}
                          placeholder="0.00"
                        />
                        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs text-gray-500 font-medium">
                          R$
                        </span>
                      </div>
                      
                      <div className="relative w-24 flex-shrink-0">
                        <input
                          type="number"
                          className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm text-center focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
                          value={service.duration}
                          onChange={(e) => updateServiceDraft(i, 'duration', e.target.value)}
                          min={5}
                          max={480}
                        />
                        <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-gray-400">
                          min
                        </span>
                      </div>
                      
                      {services.length > 1 && (
                        <button
                          onClick={() => removeServiceDraft(i)}
                          className="p-2 text-gray-400 hover:text-danger-500 hover:bg-danger-50 rounded-lg transition-all"
                          aria-label="Remover serviço"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={addServiceDraft}
                className="mt-4 flex items-center gap-2 text-sm text-primary-600 font-medium hover:text-primary-700 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Adicionar serviço
              </button>
            </div>
          )}

          {/* Step 1: Schedule */}
          {step === 1 && (
            <div className="p-6 md:p-8">
              <h2 className="text-lg font-semibold text-gray-900 mb-1">
                Horários de funcionamento
              </h2>
              <p className="text-sm text-gray-500 mb-6">
                Defina os dias e horários em que você atende
              </p>

              <div className="space-y-2">
                {schedule.map((day) => (
                  <div
                    key={day.dayOfWeek}
                    className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
                      day.enabled
                        ? 'bg-white border-gray-200'
                        : 'bg-gray-50 border-gray-100 opacity-60'
                    }`}
                  >
                    <label className="flex items-center gap-3 cursor-pointer flex-1 min-w-0">
                      <input
                        type="checkbox"
                        checked={day.enabled}
                        onChange={() => toggleDay(day.dayOfWeek)}
                        className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                      />
                      <span className="text-sm font-medium text-gray-700 w-20 flex-shrink-0">
                        {DAY_NAMES[day.dayOfWeek]}
                      </span>
                    </label>
                    {day.enabled && (
                      <div className="flex items-center gap-2 text-sm">
                        <input
                          type="time"
                          value={day.startTime}
                          onChange={(e) => updateDayTime(day.dayOfWeek, 'startTime', e.target.value)}
                          className="px-2 py-1.5 rounded-lg border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                        />
                        <span className="text-gray-400">às</span>
                        <input
                          type="time"
                          value={day.endTime}
                          onChange={(e) => updateDayTime(day.dayOfWeek, 'endTime', e.target.value)}
                          className="px-2 py-1.5 rounded-lg border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="mt-6 p-4 rounded-xl bg-gray-50 border border-gray-100">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Clock className="w-4 h-4 inline mr-1.5" />
                  Intervalo entre atendimentos
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={interval}
                    onChange={(e) => setInterval(e.target.value)}
                    className="w-20 px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm text-center focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                    min={0}
                    max={60}
                  />
                  <span className="text-sm text-gray-500">minutos</span>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Done */}
          {step === 2 && (
            <div className="p-8 md:p-12 text-center">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-success-100 mb-6 animate-scale-in">
                <CheckCircle className="w-10 h-10 text-success-500" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Tudo pronto! 🎉
              </h2>
              <p className="text-gray-500 mb-8 max-w-sm mx-auto">
                Seu negócio está configurado. Agora você pode gerenciar seus agendamentos
                e compartilhar o link público com seus clientes.
              </p>

              {business && (
                <div className="p-4 rounded-xl bg-primary-50 border border-primary-100 mb-6 max-w-sm mx-auto">
                  <p className="text-xs text-primary-600 font-medium mb-1">Seu link público:</p>
                  <p className="text-sm font-mono text-primary-700 break-all">
                    {window.location.origin}/agendar/{business.publicSlug}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Actions */}
          <div className="px-6 md:px-8 py-4 border-t border-gray-100 flex items-center justify-between bg-gray-50/50">
            {step > 0 && step < 2 ? (
              <button onClick={handleBack} className="btn-ghost text-sm">
                <ArrowLeft className="w-4 h-4" />
                Voltar
              </button>
            ) : (
              <div />
            )}

            {step < 2 ? (
              <button onClick={handleNext} className="btn-primary text-sm">
                Próximo
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button onClick={handleFinish} className="btn-primary text-sm mx-auto">
                Ir para o painel
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
