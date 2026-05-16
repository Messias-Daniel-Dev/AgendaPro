// ========================================
// AgendaPro - Dashboard Home (Painel Diário)
// ========================================

import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore, useBusinessStore, useAppointmentsStore } from '../stores';
import type { AppointmentStatus } from '../types';
import { STATUS_LABELS } from '../types';
import { getTodayStr, formatDateFull, getGreeting, formatPhone } from '../utils/helpers';
import {
  CalendarCheck, Clock, Users, CheckCircle, TrendingUp, DollarSign, Award
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { toast } from '../components/ui/Toast';

export default function DashboardHome() {
  const navigate = useNavigate();
  const owner = useAuthStore((s) => s.currentOwner);
  const business = useBusinessStore((s) => s.business);
  const appointments = useAppointmentsStore((s) => s.appointments);
  const updateStatus = useAppointmentsStore((s) => s.updateStatus);
  const clients = useAppointmentsStore((s) => s.clients);

  const today = getTodayStr();

  const todayAppointments = useMemo(
    () =>
      appointments
        .filter((a) => a.date === today)
        .sort((a, b) => a.startTime.localeCompare(b.startTime)),
    [appointments, today]
  );

  const stats = useMemo(() => {
    const total = todayAppointments.length;
    const confirmed = todayAppointments.filter((a) => a.status === 'confirmado').length;
    const pending = todayAppointments.filter((a) => a.status === 'agendado').length;
    const completed = todayAppointments.filter((a) => a.status === 'concluido').length;
    const cancelled = todayAppointments.filter((a) => a.status === 'cancelado').length;
    const noShow = todayAppointments.filter((a) => a.status === 'nao_compareceu').length;

    return { total, confirmed, pending, completed, cancelled, noShow };
  }, [todayAppointments]);

  const currentMonth = today.substring(0, 7); // "YYYY-MM"
  const monthAppointments = useMemo(() => 
    appointments.filter(a => a.date.startsWith(currentMonth)),
  [appointments, currentMonth]);

  const financialStats = useMemo(() => {
    let revenue = 0;
    let projectedRevenue = 0;
    let completedCount = 0;
    let missedCount = 0;
    const clientCounts: Record<string, number> = {};

    monthAppointments.forEach(apt => {
      const service = business?.services.find(s => s.id === apt.serviceId);
      const price = service && service.price ? Number(service.price) : 0;

      if (apt.status === 'concluido') {
        revenue += price;
        completedCount++;
        clientCounts[apt.clientId] = (clientCounts[apt.clientId] || 0) + 1;
      } else if (apt.status === 'agendado' || apt.status === 'confirmado') {
        projectedRevenue += price;
      } else if (apt.status === 'cancelado' || apt.status === 'nao_compareceu') {
        missedCount++;
      }
    });

    const avgTicket = completedCount > 0 ? revenue / completedCount : 0;
    
    // Taxa de comparecimento (somente dos eventos que já passaram/tiveram desfecho)
    const totalConcluded = completedCount + missedCount;
    const attendanceRate = totalConcluded > 0 ? (completedCount / totalConcluded) * 100 : 0;
    
    let topClientId = '';
    let maxVisits = 0;
    for (const [id, count] of Object.entries(clientCounts)) {
      if (count > maxVisits) {
        maxVisits = count;
        topClientId = id;
      }
    }

    return { revenue, projectedRevenue, avgTicket, attendanceRate, topClientId, maxVisits };
  }, [monthAppointments, business]);

  const getServiceName = (serviceId: string) => {
    return business?.services.find((s) => s.id === serviceId)?.name || 'Serviço';
  };

  const getClientName = (clientId: string) => {
    return clients.find((c) => c.id === clientId)?.name || 'Cliente';
  };

  const getClientPhone = (clientId: string) => {
    const client = clients.find((c) => c.id === clientId);
    return client ? formatPhone(client.phone) : '';
  };

  const handleStatusChange = (appointmentId: string, newStatus: AppointmentStatus) => {
    updateStatus(appointmentId, newStatus);
    toast(`Status atualizado para "${STATUS_LABELS[newStatus]}"`);
  };

  const upcomingToday = todayAppointments.filter(
    (a) => a.status === 'agendado' || a.status === 'confirmado'
  );

  return (
    <div className="page-enter max-w-6xl mx-auto space-y-10 pb-12">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1">
          <p className="text-[10px] font-black text-primary-600 uppercase tracking-[0.2em] mb-2">{formatDateFull(today)}</p>
          <h1 className="text-4xl md:text-5xl font-black text-gray-900 tracking-tighter leading-none">
            {getGreeting()}, <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-indigo-600">{owner?.name?.split(' ')[0]}</span>!
          </h1>
        </div>
        <div className="flex items-center gap-4 bg-white/50 p-2 rounded-2xl border border-gray-100 shadow-sm backdrop-blur-sm">
          <div className="flex -space-x-3">
            {[1,2,3,4].map(i => (
              <div key={i} className="w-10 h-10 rounded-full border-4 border-white bg-gray-100 shadow-sm" />
            ))}
          </div>
          <div className="pr-2">
            <p className="text-xs font-bold text-gray-900 leading-tight">{clients.length} Clientes</p>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Base Ativa</p>
          </div>
        </div>
      </div>

      {/* Primary Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
        <StatCard
          icon={CalendarCheck}
          label="Agenda de hoje"
          value={stats.total}
          color="primary"
        />
        <StatCard
          icon={Clock}
          label="Aguardando"
          value={stats.pending}
          color="warning"
        />
        <StatCard
          icon={CheckCircle}
          label="Confirmados"
          value={stats.confirmed}
          color="success"
        />
        <StatCard
          icon={Award}
          label="Ticket Médio"
          value={`R$ ${financialStats.avgTicket.toFixed(0)}`}
          color="indigo"
        />
      </div>

      {/* Financial Performance Section */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 px-1">
          <TrendingUp className="w-4 h-4 text-primary-600" />
          <h2 className="text-xs font-black text-gray-400 uppercase tracking-widest">Performance Financeira do Mês</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-card group p-8 rounded-[2rem] border-l-8 border-l-emerald-500 overflow-hidden relative">
            <DollarSign className="absolute -right-4 -bottom-4 w-32 h-32 text-emerald-50 opacity-10 group-hover:scale-110 transition-transform duration-500" />
            <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">Receita Realizada</p>
            <p className="text-4xl font-black text-emerald-600 tracking-tighter">
              R$ {financialStats.revenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </p>
            <div className="mt-6 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-black text-emerald-600 uppercase">Valores Liquidados</span>
            </div>
          </div>

          <div className="glass-card group p-8 rounded-[2rem] border-l-8 border-l-primary-500 overflow-hidden relative">
            <TrendingUp className="absolute -right-4 -bottom-4 w-32 h-32 text-primary-50 opacity-10 group-hover:scale-110 transition-transform duration-500" />
            <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">Projeção do Mês</p>
            <p className="text-4xl font-black text-primary-600 tracking-tighter">
              R$ {financialStats.projectedRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </p>
            <div className="mt-6 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-primary-500" />
              <span className="text-[10px] font-black text-primary-600 uppercase">Faturamento Estimado</span>
            </div>
          </div>

          <div className="glass-card group p-8 rounded-[2rem] border-l-8 border-l-indigo-500 overflow-hidden relative">
            <Users className="absolute -right-4 -bottom-4 w-32 h-32 text-indigo-50 opacity-10 group-hover:scale-110 transition-transform duration-500" />
            <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">Taxa de Presença</p>
            <p className="text-4xl font-black text-indigo-600 tracking-tighter">
              {financialStats.attendanceRate.toFixed(1)}%
            </p>
            <div className="mt-6 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-indigo-500" />
              <span className="text-[10px] font-black text-indigo-600 uppercase">Fidelidade dos Clientes</span>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Appointments Feed */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-3">
              <div className="w-2 h-8 bg-gray-900 rounded-full" />
              <h2 className="text-2xl font-black text-gray-900 tracking-tight">Agenda de Hoje</h2>
            </div>
            <button 
              onClick={() => navigate('/dashboard/agendamentos')}
              className="text-xs font-black text-primary-600 uppercase tracking-widest hover:text-primary-700 transition-colors"
            >
              Ver Agenda Completa →
            </button>
          </div>

          <div className="space-y-4">
            {upcomingToday.length > 0 ? (
              upcomingToday.map((appointment) => (
                <div
                  key={appointment.id}
                  className="group glass-card p-6 rounded-3xl flex items-center gap-6 hover:translate-x-2 transition-all duration-300"
                >
                  <div className="flex-shrink-0 w-20 text-center border-r border-gray-100 pr-6">
                    <p className="text-xl font-black text-gray-900 leading-none mb-1">{appointment.startTime}</p>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{appointment.endTime}</p>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-black text-gray-900 tracking-tight truncate group-hover:text-primary-600 transition-colors">
                      {getClientName(appointment.clientId)}
                    </h3>
                    <div className="flex items-center gap-3 mt-1.5">
                      <span className="text-xs font-bold text-gray-500 px-2.5 py-1 bg-gray-50 rounded-lg">
                        {getServiceName(appointment.serviceId)}
                      </span>
                      <span className="text-xs font-medium text-gray-400">
                        {getClientPhone(appointment.clientId)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <select
                      className="text-xs font-black border-none bg-gray-50 rounded-xl px-4 py-2.5 focus:ring-0 cursor-pointer hover:bg-gray-100 transition-all uppercase tracking-wider"
                      value={appointment.status}
                      onChange={(e) => handleStatusChange(appointment.id, e.target.value as AppointmentStatus)}
                    >
                      {Object.entries(STATUS_LABELS).map(([value, label]) => (
                        <option key={value} value={value}>{label}</option>
                      ))}
                    </select>
                  </div>
                </div>
              ))
            ) : (
              <div className="glass-card p-20 rounded-[3rem] text-center border-dashed border-gray-200">
                <div className="w-24 h-24 bg-gray-50 rounded-[2rem] flex items-center justify-center mx-auto mb-6 transform rotate-12 group-hover:rotate-0 transition-transform duration-500">
                  <CalendarCheck className="w-12 h-12 text-gray-300" />
                </div>
                <h3 className="text-xl font-black text-gray-900 tracking-tight">Tudo pronto por hoje!</h3>
                <p className="text-sm text-gray-400 mt-2 max-w-xs mx-auto">Você não tem novos agendamentos confirmados ou pendentes para o momento.</p>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Insights */}
        <div className="space-y-8">
          {/* Action Card */}
          <div className="glass-card p-8 rounded-[2.5rem] bg-gradient-to-br from-gray-900 to-black text-white border-none shadow-2xl shadow-gray-900/20 relative overflow-hidden">
            <Award className="absolute -right-6 -top-6 w-32 h-32 text-white opacity-10" />
            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] opacity-60 mb-6">Performance Pro</h3>
            <p className="text-2xl font-black tracking-tight leading-tight mb-8">
              Sua taxa de comparecimento está <span className="text-emerald-400">acima da média</span> da região.
            </p>
            <button className="w-full py-4 bg-white/10 hover:bg-white/20 backdrop-blur-xl rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all border border-white/10">
              Ver Insights Detalhados
            </button>
          </div>

          {/* Top Customer */}
          {financialStats.topClientId && (
            <div className="glass-card p-6 rounded-[2rem] relative group">
              <div className="absolute top-4 right-4">
                <Award className="w-5 h-5 text-amber-400" />
              </div>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Cliente Destaque</p>
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-gradient-to-br from-indigo-50 to-indigo-100 rounded-2xl flex items-center justify-center text-indigo-600 font-black text-xl shadow-inner">
                  {getClientName(financialStats.topClientId).charAt(0)}
                </div>
                <div>
                  <p className="text-base font-black text-gray-900 tracking-tight">{getClientName(financialStats.topClientId)}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">{financialStats.maxVisits} visitas este mês</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Share Link */}
          {business && (
            <div className="glass-card p-6 rounded-[2rem] bg-indigo-50/50 border-indigo-100/50">
              <h3 className="text-[10px] font-black text-indigo-900 uppercase tracking-widest mb-4">Seu Link Público</h3>
              <div className="flex flex-col gap-3">
                <div className="bg-white px-4 py-3 rounded-xl border border-indigo-100 text-xs font-medium text-indigo-600 truncate">
                  {window.location.origin}/agendar/{business.publicSlug}
                </div>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(`${window.location.origin}/agendar/${business.publicSlug}`);
                    toast('Link copiado com sucesso! 🚀');
                  }}
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-xl transition-all shadow-lg shadow-indigo-200"
                >
                  Copiar Link
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// --- High-Fidelity Stat Card ---
function StatCard({ icon: Icon, label, value, color }: { 
  icon: LucideIcon;
  label: string; 
  value: string | number;
  color: 'primary' | 'success' | 'warning' | 'indigo';
}) {
  const colorStyles = {
    primary: 'text-primary-600 bg-primary-50',
    success: 'text-emerald-600 bg-emerald-50',
    warning: 'text-amber-600 bg-amber-50',
    indigo: 'text-indigo-600 bg-indigo-50',
  };

  return (
    <div className="glass-card p-6 rounded-[2rem] group hover:-translate-y-1.5 transition-all duration-500 ease-out">
      <div className={`w-12 h-12 rounded-2xl ${colorStyles[color]} flex items-center justify-center mb-4 group-hover:scale-110 group-hover:rotate-3 transition-all duration-500`}>
        <Icon className="w-6 h-6" />
      </div>
      <div>
        <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.15em] mb-1">{label}</p>
        <h3 className="text-3xl font-black text-gray-900 tracking-tighter leading-none">{value}</h3>
      </div>
    </div>
  );
}
