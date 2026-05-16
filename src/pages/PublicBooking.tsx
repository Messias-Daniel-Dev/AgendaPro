// ========================================
// AgendaPro - Public Booking Page (Client)
// ========================================

import { useState, useEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { useBusinessStore, useAppointmentsStore } from '../stores';
import type { Service, TimeSlot, Business, AppointmentStatus } from '../types';
import { DAY_NAMES_SHORT } from '../types';
import {
  calculateAvailableSlots, getNextDays, formatDateFull,
  addMinutesToTime, isValidPhone, canCancel, getTodayStr, formatDateShort
} from '../utils/helpers';
import { StatusBadge } from '../components/ui/StatusBadge';
import {
  Calendar, Clock, ArrowRight, ArrowLeft, Check,
  User, Phone, Mail, Scissors, CalendarDays,
  ChevronLeft, ChevronRight, XCircle, CheckCircle
} from 'lucide-react';
import { toast } from '../components/ui/Toast';
import { googleCalendarService } from '../services/googleCalendarService';

type Step = 'service' | 'date' | 'time' | 'form' | 'success' | 'my-appointments';

export default function PublicBooking() {
  const { slug } = useParams<{ slug: string }>();
  const loadBusinessBySlug = useBusinessStore((s) => s.loadPublicBusiness);
  const appointments = useAppointmentsStore((s) => s.appointments);
  const loadAppointments = useAppointmentsStore((s) => s.loadAppointments);
  const addAppointment = useAppointmentsStore((s) => s.addAppointment);
  const cancelAppointment = useAppointmentsStore((s) => s.updateStatus); // cancelAppointment isn't directly exposed, but we can use updateStatus

  const [business, setBusiness] = useState<Business | null>(null);
  const [step, setStep] = useState<Step>('service');
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [datePageOffset, setDatePageOffset] = useState(0);
  const [formData, setFormData] = useState({ name: '', phone: '', email: '' });
  const [loading, setLoading] = useState(false);
  const [clientId, setClientId] = useState('');
  const [blockedIntervals, setBlockedIntervals] = useState<{ start: string; end: string }[]>([]);

  // Load business data
  useEffect(() => {
    async function loadData() {
      if (slug) {
        const result = await loadBusinessBySlug(slug);
        if (result) {
          setBusiness(result.business);
          loadAppointments(result.business.id);
        }

        // Restore client session
        const savedClientId = localStorage.getItem(`agendapro_client_${slug}`);
        if (savedClientId) {
          setClientId(savedClientId);
        }
      }
    }
    loadData();
  }, [slug, loadAppointments, loadBusinessBySlug]);

  // Fetch Google Calendar blocks
  useEffect(() => {
    async function fetchBlocks() {
      if (business?.id && selectedDate && business.syncGoogleEnabled) {
        const blocks = await googleCalendarService.getBlockedSlots(business.id, selectedDate);
        setBlockedIntervals(blocks);
      } else {
        setBlockedIntervals([]);
      }
    }
    fetchBlocks();
  }, [business?.id, selectedDate, business?.syncGoogleEnabled]);

  // Realtime synchronization
  const subscribeToAppointments = useAppointmentsStore((s) => s.subscribeToAppointments);
  useEffect(() => {
    if (business?.id) {
      const unsubscribe = subscribeToAppointments(business.id);
      return () => unsubscribe();
    }
  }, [business?.id, subscribeToAppointments]);

  // Available dates (next 30 days)
  const availableDates = useMemo(() => {
    return getNextDays(30);
  }, []);

  // Display 7 dates at a time
  const visibleDates = availableDates.slice(datePageOffset, datePageOffset + 7);

  // Available slots for selected date
  const slots = useMemo(() => {
    if (!business || !selectedService || !selectedDate) return [];
    return calculateAvailableSlots(
      selectedDate,
      selectedService,
      business.schedule,
      appointments,
      business.intervalMinutes,
      blockedIntervals
    );
  }, [business, selectedService, selectedDate, appointments, blockedIntervals]);

  // My appointments
  const myAppointments = useMemo(() => {
    if (!clientId || !business) return [];
    return appointments
      .filter((a) => a.clientId === clientId && a.businessId === business.id)
      .sort((a, b) => {
        if (a.date !== b.date) return b.date.localeCompare(a.date);
        return a.startTime.localeCompare(b.startTime);
      });
  }, [clientId, appointments, business]);

  const handleSelectService = (service: Service) => {
    setSelectedService(service);
    setStep('date');
  };

  const handleSelectDate = (date: string) => {
    setSelectedDate(date);
    setSelectedTime('');
    setStep('time');
  };

  const handleSelectTime = (slot: TimeSlot) => {
    if (!slot.available) return;
    setSelectedTime(slot.time);
    setStep('form');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!business || !selectedService || !selectedDate || !selectedTime) return;

    if (!isValidPhone(formData.phone)) {
      toast('Informe um telefone válido com DDD.', 'error');
      return;
    }

    setLoading(true);
    
    const endTime = addMinutesToTime(selectedTime, selectedService.durationMinutes);
    const success = await addAppointment({
      businessId: business.id,
      serviceId: selectedService.id,
      date: selectedDate,
      startTime: selectedTime,
      endTime,
      status: 'agendado' as AppointmentStatus,
      clientId: '' // Será ignorado e criado pela store
    }, {
      businessId: business.id,
      name: formData.name,
      phone: formData.phone.replace(/\D/g, ''),
      email: formData.email || undefined
    });

    if (success) {
      // Reload appointments to get the new client id if needed
      await loadAppointments(business.id);
      setStep('success');
      toast('Agendamento realizado! 🎉');
    } else {
      toast('Erro ao realizar agendamento. Tente novamente.', 'error');
    }
    
    setLoading(false);
  };


  const cancelAppointment = useAppointmentsStore((s) => s.cancelAppointment);

  const handleCancel = async (id: string, date: string, time: string) => {
    if (!canCancel(date, time)) {
      toast('Agendamentos só podem ser cancelados com 2h de antecedência.', 'error');
      return;
    }

    if (window.confirm('Tem certeza que deseja cancelar este agendamento?')) {
      setLoading(true);
      const success = await cancelAppointment(id);
      if (success) {
        toast('Agendamento cancelado com sucesso.');
      } else {
        toast('Erro ao cancelar agendamento.', 'error');
      }
      setLoading(false);
    }
  };

  const handleNewBooking = () => {
    setStep('service');
    setSelectedService(null);
    setSelectedDate('');
    setSelectedTime('');
    setFormData({ name: '', phone: '', email: '' });
  };

  const getDayInfo = (dateStr: string) => {
    const d = new Date(dateStr + 'T12:00:00');
    return {
      dayName: DAY_NAMES_SHORT[d.getDay()],
      dayNum: d.getDate(),
      isToday: dateStr === getTodayStr(),
    };
  };

  if (!business) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="text-center">
          <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h1 className="text-xl font-bold text-gray-900 mb-2">Página não encontrada</h1>
          <p className="text-gray-500">Este link de agendamento não existe ou foi removido.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-lg border-b border-gray-100 sticky top-0 z-20">
        <div className="max-w-lg mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-600 to-primary-700 shadow-md shadow-primary-500/20 flex items-center justify-center">
              <Calendar className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold text-gray-900">{business.name}</h1>
              <p className="text-xs text-gray-400">Agendamento online</p>
            </div>
          </div>
          {clientId && (
            <button
              onClick={() => setStep(step === 'my-appointments' ? 'service' : 'my-appointments')}
              className="btn-ghost text-xs"
            >
              <CalendarDays className="w-4 h-4" />
              {step === 'my-appointments' ? 'Novo' : 'Meus'}
            </button>
          )}
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-6">
        {/* Breadcrumb */}
        {step !== 'success' && step !== 'my-appointments' && (
          <div className="flex items-center gap-2 mb-6 text-xs overflow-x-auto">
            {(['service', 'date', 'time', 'form'] as Step[]).map((s, i) => {
              const labels = ['Serviço', 'Data', 'Horário', 'Confirmar'];
              const current = ['service', 'date', 'time', 'form'].indexOf(step);
              const isActive = i === current;
              const isDone = i < current;

              return (
                <div key={s} className="flex items-center gap-2">
                  {i > 0 && <div className="w-4 h-px bg-gray-200" />}
                  <span
                    className={`px-2.5 py-1 rounded-full font-medium whitespace-nowrap ${
                      isActive
                        ? 'bg-primary-600 text-white'
                        : isDone
                        ? 'bg-success-100 text-success-600'
                        : 'bg-gray-100 text-gray-400'
                    }`}
                  >
                    {isDone ? '✓' : i + 1}. {labels[i]}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {/* Step: Select Service */}
        {step === 'service' && (
          <div className="animate-fade-in">
            <h2 className="text-xl font-bold text-gray-900 mb-1">Escolha o serviço</h2>
            <p className="text-sm text-gray-500 mb-6">Selecione o serviço que deseja agendar</p>

            <div className="space-y-3">
              {business.services.map((service) => (
                <button
                  key={service.id}
                  onClick={() => handleSelectService(service)}
                  className="w-full flex items-center gap-4 p-4 bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:border-primary-200 transition-all text-left group"
                >
                  <div className="w-12 h-12 rounded-xl bg-primary-50 flex items-center justify-center group-hover:bg-primary-100 transition-colors">
                    <Scissors className="w-5 h-5 text-primary-600" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">{service.name}</p>
                    <p className="text-sm text-gray-500 flex items-center gap-1 mt-0.5">
                      <Clock className="w-3.5 h-3.5" />
                      {service.durationMinutes} minutos
                    </p>
                  </div>
                  <ArrowRight className="w-5 h-5 text-gray-300 group-hover:text-primary-500 transition-colors" />
                </button>
              ))}
            </div>

            {business.services.length === 0 && (
              <div className="text-center py-12">
                <Scissors className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">Nenhum serviço disponível no momento</p>
              </div>
            )}
          </div>
        )}

        {/* Step: Select Date */}
        {step === 'date' && (
          <div className="animate-fade-in">
            <button onClick={() => setStep('service')} className="btn-ghost text-sm mb-4 -ml-2">
              <ArrowLeft className="w-4 h-4" />
              Voltar
            </button>

            <h2 className="text-xl font-bold text-gray-900 mb-1">Escolha a data</h2>
            <p className="text-sm text-gray-500 mb-6">
              <Scissors className="w-3.5 h-3.5 inline mr-1" />
              {selectedService?.name} • {selectedService?.durationMinutes}min
            </p>

            {/* Date picker */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 mb-4">
              <div className="flex items-center justify-between mb-4">
                <button
                  onClick={() => setDatePageOffset(Math.max(0, datePageOffset - 7))}
                  disabled={datePageOffset === 0}
                  className="p-2 hover:bg-gray-100 rounded-lg disabled:opacity-30 transition-all"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <span className="text-sm font-medium text-gray-700">
                  Próximos dias disponíveis
                </span>
                <button
                  onClick={() => setDatePageOffset(Math.min(23, datePageOffset + 7))}
                  disabled={datePageOffset >= 23}
                  className="p-2 hover:bg-gray-100 rounded-lg disabled:opacity-30 transition-all"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-7 gap-2">
                {visibleDates.map((dateStr) => {
                  const { dayName, dayNum, isToday } = getDayInfo(dateStr);
                  const dateObj = new Date(dateStr + 'T12:00:00');
                  const daySchedule = business.schedule.find(
                    (s) => s.dayOfWeek === dateObj.getDay()
                  );
                  const isOpen = daySchedule?.enabled ?? false;
                  const isSelected = dateStr === selectedDate;

                  return (
                    <button
                      key={dateStr}
                      onClick={() => isOpen && handleSelectDate(dateStr)}
                      disabled={!isOpen}
                      className={`flex flex-col items-center gap-1 py-3 rounded-xl text-sm transition-all ${
                        isSelected
                          ? 'bg-primary-600 text-white shadow-lg shadow-primary-500/25'
                          : isOpen
                          ? 'bg-gray-50 hover:bg-primary-50 hover:text-primary-600 text-gray-700'
                          : 'bg-gray-50 text-gray-300 cursor-not-allowed'
                      }`}
                    >
                      <span className="text-xs font-medium opacity-80">{dayName}</span>
                      <span className={`text-lg font-bold ${isToday && !isSelected ? 'text-primary-600' : ''}`}>
                        {dayNum}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Step: Select Time */}
        {step === 'time' && (
          <div className="animate-fade-in">
            <button onClick={() => setStep('date')} className="btn-ghost text-sm mb-4 -ml-2">
              <ArrowLeft className="w-4 h-4" />
              Voltar
            </button>

            <h2 className="text-xl font-bold text-gray-900 mb-1">Escolha o horário</h2>
            <p className="text-sm text-gray-500 mb-6">
              {formatDateFull(selectedDate)}
            </p>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
              {slots.length === 0 ? (
                <div className="text-center py-8">
                  <Clock className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                  <p className="text-gray-500 text-sm">Nenhum horário disponível nesta data</p>
                  <button
                    onClick={() => setStep('date')}
                    className="btn-ghost text-sm mt-3 text-primary-600"
                  >
                    Escolher outra data
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {slots.map((slot) => (
                    <button
                      key={slot.time}
                      onClick={() => handleSelectTime(slot)}
                      disabled={!slot.available}
                      className={`py-3 px-2 rounded-xl text-sm font-medium transition-all ${
                        selectedTime === slot.time
                          ? 'bg-primary-600 text-white shadow-lg shadow-primary-500/25'
                          : slot.available
                          ? 'bg-gray-50 text-gray-700 hover:bg-primary-50 hover:text-primary-600'
                          : 'bg-gray-100 text-gray-300 cursor-not-allowed line-through'
                      }`}
                    >
                      {slot.time}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Step: Confirmation Form */}
        {step === 'form' && (
          <div className="animate-fade-in">
            <button onClick={() => setStep('time')} className="btn-ghost text-sm mb-4 -ml-2">
              <ArrowLeft className="w-4 h-4" />
              Voltar
            </button>

            <h2 className="text-xl font-bold text-gray-900 mb-1">Confirme seus dados</h2>
            <p className="text-sm text-gray-500 mb-6">
              Preencha seus dados para confirmar o agendamento
            </p>

            {/* Summary */}
            <div className="bg-primary-50 rounded-2xl border border-primary-100 p-4 mb-6">
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-gray-700">
                  <Scissors className="w-4 h-4 text-primary-500" />
                  <span className="font-medium">{selectedService?.name}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-700">
                  <Calendar className="w-4 h-4 text-primary-500" />
                  <span>{formatDateFull(selectedDate)}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-700">
                  <Clock className="w-4 h-4 text-primary-500" />
                  <span>
                    {selectedTime} - {selectedService ? addMinutesToTime(selectedTime, selectedService.durationMinutes) : ''}
                  </span>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="client-name" className="block text-sm font-medium text-gray-700 mb-1.5">
                  <User className="w-3.5 h-3.5 inline mr-1" />
                  Nome completo *
                </label>
                <input
                  id="client-name"
                  type="text"
                  className="input-base"
                  placeholder="Seu nome"
                  value={formData.name}
                  onChange={(e) => setFormData((f) => ({ ...f, name: e.target.value }))}
                  required
                />
              </div>

              <div>
                <label htmlFor="client-phone" className="block text-sm font-medium text-gray-700 mb-1.5">
                  <Phone className="w-3.5 h-3.5 inline mr-1" />
                  WhatsApp *
                </label>
                <input
                  id="client-phone"
                  type="tel"
                  className="input-base"
                  placeholder="(11) 99999-9999"
                  value={formData.phone}
                  onChange={(e) => setFormData((f) => ({ ...f, phone: e.target.value }))}
                  required
                />
              </div>

              <div>
                <label htmlFor="client-email" className="block text-sm font-medium text-gray-700 mb-1.5">
                  <Mail className="w-3.5 h-3.5 inline mr-1" />
                  E-mail (opcional)
                </label>
                <input
                  id="client-email"
                  type="email"
                  className="input-base"
                  placeholder="seu@email.com"
                  value={formData.email}
                  onChange={(e) => setFormData((f) => ({ ...f, email: e.target.value }))}
                />
              </div>

              <button
                type="submit"
                className="btn-primary w-full text-sm"
                disabled={loading}
              >
                {loading ? (
                  <span className="animate-pulse-soft">Agendando...</span>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    Confirmar agendamento
                  </>
                )}
              </button>
            </form>
          </div>
        )}

        {/* Step: Success */}
        {step === 'success' && (
          <div className="animate-scale-in text-center py-8">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-success-100 mb-6">
              <CheckCircle className="w-10 h-10 text-success-500" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Agendamento confirmado! 🎉
            </h2>
            <p className="text-gray-500 mb-2 max-w-sm mx-auto">
              Seu agendamento foi realizado com sucesso.
            </p>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mt-6 text-left max-w-sm mx-auto">
              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Serviço</span>
                  <span className="font-medium">{selectedService?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Data</span>
                  <span className="font-medium">{formatDateShort(selectedDate)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Horário</span>
                  <span className="font-medium">{selectedTime}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Status</span>
                  <StatusBadge status="agendado" size="sm" />
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3 mt-6 max-w-sm mx-auto">
              <button onClick={handleNewBooking} className="btn-primary text-sm w-full">
                Fazer novo agendamento
              </button>
              <button
                onClick={() => setStep('my-appointments')}
                className="btn-secondary text-sm w-full"
              >
                <CalendarDays className="w-4 h-4" />
                Meus agendamentos
              </button>
            </div>
          </div>
        )}

        {/* My Appointments */}
        {step === 'my-appointments' && (
          <div className="animate-fade-in">
            <h2 className="text-xl font-bold text-gray-900 mb-1">Meus agendamentos</h2>
            <p className="text-sm text-gray-500 mb-6">
              Acompanhe o status dos seus agendamentos
            </p>

            {myAppointments.length === 0 ? (
              <div className="text-center py-12">
                <CalendarDays className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">Nenhum agendamento encontrado</p>
                <button onClick={handleNewBooking} className="btn-primary text-sm mt-4">
                  Fazer agendamento
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {myAppointments.map((apt) => {
                  const service = business.services.find((s) => s.id === apt.serviceId);
                  const isUpcoming = apt.status === 'agendado' || apt.status === 'confirmado';
                  const cancelable = isUpcoming && canCancel(apt.date, apt.startTime);

                  return (
                    <div
                      key={apt.id}
                      className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="font-semibold text-gray-900 text-sm">
                            {service?.name || 'Serviço'}
                          </p>
                          <p className="text-xs text-gray-500 mt-0.5">
                            {formatDateShort(apt.date)} • {apt.startTime} - {apt.endTime}
                          </p>
                        </div>
                        <StatusBadge status={apt.status} size="sm" />
                      </div>

                      {cancelable && (
                        <button
                          onClick={() => handleCancel(apt.id, apt.date, apt.startTime)}
                          className="mt-2 flex items-center gap-1.5 text-xs text-danger-500 hover:text-danger-600 font-medium transition-colors"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          Cancelar agendamento
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <button onClick={handleNewBooking} className="btn-primary text-sm w-full mt-6">
              <Calendar className="w-4 h-4" />
              Novo agendamento
            </button>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="text-center py-6 text-xs text-gray-400">
        Powered by <span className="font-semibold text-primary-500">AgendaPro</span>
      </footer>
    </div>
  );
}
