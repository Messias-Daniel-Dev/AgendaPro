// ========================================
// AgendaPro - Appointments List Page
// ========================================

import { useState, useMemo } from 'react';
import { useBusinessStore, useAppointmentsStore } from '../stores';
import { StatusBadge } from '../components/ui/StatusBadge';
import type { AppointmentStatus } from '../types';
import { STATUS_LABELS } from '../types';
import { formatDateShort, formatPhone, getTodayStr } from '../utils/helpers';
import { toast } from '../components/ui/Toast';
import {
  Search, Filter, CheckCircle, XCircle, UserCheck, Ban,
  ChevronDown, Calendar
} from 'lucide-react';

export default function AppointmentsPage() {
  const business = useBusinessStore((s) => s.business);
  const appointments = useAppointmentsStore((s) => s.appointments);
  const updateStatus = useAppointmentsStore((s) => s.updateStatus);
  const clients = useAppointmentsStore((s) => s.clients);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<AppointmentStatus | 'all'>('all');
  const [dateFilter, setDateFilter] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const services = useMemo(() => business?.services ?? [], [business?.services]);

  const filtered = useMemo(() => {
    let result = [...appointments].sort((a, b) => {
      // Sort by date desc, then time asc
      if (a.date !== b.date) return b.date.localeCompare(a.date);
      return a.startTime.localeCompare(b.startTime);
    });

    if (statusFilter !== 'all') {
      result = result.filter((a) => a.status === statusFilter);
    }

    if (dateFilter) {
      result = result.filter((a) => a.date === dateFilter);
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter((a) => {
        const client = clients.find((c) => c.id === a.clientId);
        const service = services.find((s) => s.id === a.serviceId);
        return (
          client?.name?.toLowerCase().includes(q) ||
          client?.phone?.includes(q) ||
          service?.name?.toLowerCase().includes(q)
        );
      });
    }

    return result;
  }, [appointments, statusFilter, dateFilter, search, clients, services]);

  const handleStatusChange = (appointmentId: string, status: AppointmentStatus) => {
    updateStatus(appointmentId, status);
    toast(`Status atualizado para "${STATUS_LABELS[status]}"`);
  };

  const today = getTodayStr();

  return (
    <div className="page-enter max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Agendamentos</h1>
        <p className="text-sm text-gray-500 mt-1">
          Gerencie todos os seus agendamentos
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 mb-4">
        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 focus:bg-white transition-all"
              placeholder="Buscar por cliente ou serviço..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`btn-ghost text-sm ${showFilters ? 'bg-gray-100' : ''}`}
          >
            <Filter className="w-4 h-4" />
            Filtros
            <ChevronDown
              className={`w-3 h-3 transition-transform ${showFilters ? 'rotate-180' : ''}`}
            />
          </button>
        </div>

        {showFilters && (
          <div className="flex flex-wrap items-center gap-3 mt-3 pt-3 border-t border-gray-100 animate-slide-down">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-gray-400" />
              <input
                type="date"
                className="px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
              />
              {dateFilter && (
                <button
                  onClick={() => setDateFilter('')}
                  className="text-xs text-primary-600 hover:text-primary-700"
                >
                  Limpar
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                onClick={() => setStatusFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  statusFilter === 'all'
                    ? 'bg-gray-900 text-white'
                    : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                }`}
              >
                Todos
              </button>
              {(Object.entries(STATUS_LABELS) as [AppointmentStatus, string][]).map(
                ([key, label]) => (
                  <button
                    key={key}
                    onClick={() => setStatusFilter(key)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      statusFilter === key
                        ? 'bg-gray-900 text-white'
                        : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                    }`}
                  >
                    {label}
                  </button>
                )
              )}
            </div>

            {/* Quick date filters */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setDateFilter(today)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-primary-50 text-primary-600 hover:bg-primary-100 transition-all"
              >
                Hoje
              </button>
            </div>
          </div>
        )}
      </div>

      {/* List */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {filtered.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">Nenhum agendamento encontrado</p>
            <p className="text-sm text-gray-400 mt-1">
              Ajuste os filtros ou aguarde novos agendamentos
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {filtered.map((apt) => {
              const client = clients.find((c) => c.id === apt.clientId);
              const service = services.find((s) => s.id === apt.serviceId);

              return (
                <div
                  key={apt.id}
                  className="flex items-center gap-3 md:gap-4 px-4 md:px-5 py-4 hover:bg-gray-50/50 transition-colors"
                >
                  {/* Time + Date */}
                  <div className="w-20 md:w-24 flex-shrink-0">
                    <p className="text-sm font-bold text-gray-900">{apt.startTime}</p>
                    <p className="text-xs text-gray-400">{formatDateShort(apt.date)}</p>
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {client?.name || 'Cliente'}
                    </p>
                    <p className="text-xs text-gray-500 truncate">
                      {service?.name || 'Serviço'} •{' '}
                      {client ? formatPhone(client.phone) : ''}
                    </p>
                  </div>

                  {/* Status */}
                  <StatusBadge status={apt.status} size="sm" />

                  {/* Actions */}
                  <div className="flex items-center gap-1 flex-shrink-0">
                    {apt.status === 'agendado' && (
                      <button
                        onClick={() => handleStatusChange(apt.id, 'confirmado')}
                        className="p-1.5 text-success-500 hover:bg-success-50 rounded-lg transition-all"
                        title="Confirmar"
                      >
                        <UserCheck className="w-4 h-4" />
                      </button>
                    )}
                    {(apt.status === 'agendado' || apt.status === 'confirmado') && (
                      <>
                        <button
                          onClick={() => handleStatusChange(apt.id, 'concluido')}
                          className="p-1.5 text-primary-500 hover:bg-primary-50 rounded-lg transition-all"
                          title="Concluir"
                        >
                          <CheckCircle className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleStatusChange(apt.id, 'nao_compareceu')}
                          className="p-1.5 text-gray-400 hover:bg-gray-100 rounded-lg transition-all"
                          title="Não compareceu"
                        >
                          <XCircle className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleStatusChange(apt.id, 'cancelado')}
                          className="p-1.5 text-danger-400 hover:bg-danger-50 rounded-lg transition-all"
                          title="Cancelar"
                        >
                          <Ban className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Count */}
        <div className="px-5 py-3 bg-gray-50 border-t border-gray-100 text-xs text-gray-400">
          {filtered.length} agendamento{filtered.length !== 1 ? 's' : ''} encontrado
          {filtered.length !== 1 ? 's' : ''}
        </div>
      </div>
    </div>
  );
}
