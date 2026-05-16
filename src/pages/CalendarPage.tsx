// ========================================
// AgendaPro - Calendar Page
// ========================================

import { useState, useMemo, useCallback } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import type { EventClickArg } from '@fullcalendar/core';
import { useBusinessStore, useAppointmentsStore } from '../stores';
import { STATUS_LABELS } from '../types';
import type { AppointmentStatus, Appointment } from '../types';
import { Modal } from '../components/ui/Modal';
import { StatusBadge } from '../components/ui/StatusBadge';
import { formatPhone } from '../utils/helpers';
import { toast } from '../components/ui/Toast';
import {
  User, Phone, Mail, Clock, Scissors, FileText,
  CheckCircle, XCircle, UserCheck, Ban
} from 'lucide-react';

const STATUS_COLOR_MAP: Record<AppointmentStatus, string> = {
  agendado: '#f59e0b',
  confirmado: '#3b82f6',
  concluido: '#10b981',
  cancelado: '#ef4444',
  nao_compareceu: '#6b7280',
};

export default function CalendarPage() {
  const business = useBusinessStore((s) => s.business);
  const appointments = useAppointmentsStore((s) => s.appointments);
  const updateStatus = useAppointmentsStore((s) => s.updateStatus);
  const clients = useAppointmentsStore((s) => s.clients);

  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const events = useMemo(() => {
    return appointments.map((apt) => {
      const service = business?.services.find((s) => s.id === apt.serviceId);
      const client = clients.find((c) => c.id === apt.clientId);
      return {
        id: apt.id,
        title: `${client?.name || 'Cliente'} - ${service?.name || 'Serviço'}`,
        start: `${apt.date}T${apt.startTime}:00`,
        end: `${apt.date}T${apt.endTime}:00`,
        backgroundColor: STATUS_COLOR_MAP[apt.status],
        borderColor: 'transparent',
        classNames: [`fc-event-${apt.status}`],
        extendedProps: { appointment: apt },
      };
    });
  }, [appointments, business, clients]);

  const handleEventClick = useCallback((info: EventClickArg) => {
    const apt = info.event.extendedProps.appointment as Appointment;
    setSelectedAppointment(apt);
    setModalOpen(true);
  }, []);

  const handleStatusChange = (status: AppointmentStatus) => {
    if (!selectedAppointment) return;
    updateStatus(selectedAppointment.id, status);
    setSelectedAppointment({ ...selectedAppointment, status });
    toast(`Status atualizado para "${STATUS_LABELS[status]}"`);
  };

  const getClient = (clientId: string) => clients.find((c) => c.id === clientId);
  const getService = (serviceId: string) => business?.services.find((s) => s.id === serviceId);

  return (
    <div className="page-enter max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Calendário</h1>
        <p className="text-sm text-gray-500 mt-1">
          Visualize e gerencie todos os agendamentos
        </p>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-3 mb-4 text-xs">
        {(Object.entries(STATUS_LABELS) as [AppointmentStatus, string][]).map(([key, label]) => (
          <div key={key} className="flex items-center gap-1.5">
            <span
              className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: STATUS_COLOR_MAP[key] }}
            />
            <span className="text-gray-600">{label}</span>
          </div>
        ))}
      </div>

      {/* Calendar */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-3 md:p-5">
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView="timeGridWeek"
          headerToolbar={{
            left: 'prev,next today',
            center: 'title',
            right: 'timeGridDay,timeGridWeek,dayGridMonth',
          }}
          locale="pt-br"
          buttonText={{
            today: 'Hoje',
            day: 'Dia',
            week: 'Semana',
            month: 'Mês',
          }}
          allDaySlot={false}
          slotMinTime="06:00:00"
          slotMaxTime="22:00:00"
          slotDuration="00:30:00"
          expandRows={true}
          height="auto"
          events={events}
          eventClick={handleEventClick}
          nowIndicator={true}
          dayMaxEvents={3}
          weekends={true}
          firstDay={1}
        />
      </div>

      {/* Appointment Detail Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Detalhes do Agendamento"
      >
        {selectedAppointment && (() => {
          const client = getClient(selectedAppointment.clientId);
          const service = getService(selectedAppointment.serviceId);

          return (
            <div className="space-y-5">
              {/* Status */}
              <div className="flex items-center justify-between">
                <StatusBadge status={selectedAppointment.status} />
                <span className="text-sm text-gray-500">
                  {selectedAppointment.date} às {selectedAppointment.startTime}
                </span>
              </div>

              {/* Info */}
              <div className="space-y-3 p-4 bg-gray-50 rounded-xl">
                <InfoRow icon={User} label="Cliente" value={client?.name || 'N/A'} />
                <InfoRow icon={Phone} label="Telefone" value={client ? formatPhone(client.phone) : 'N/A'} />
                {client?.email && <InfoRow icon={Mail} label="E-mail" value={client.email} />}
                <InfoRow icon={Scissors} label="Serviço" value={service?.name || 'N/A'} />
                <InfoRow icon={Clock} label="Horário" value={`${selectedAppointment.startTime} - ${selectedAppointment.endTime}`} />
                {selectedAppointment.notes && (
                  <InfoRow icon={FileText} label="Notas" value={selectedAppointment.notes} />
                )}
              </div>

              {/* Actions */}
              {(selectedAppointment.status === 'agendado' || selectedAppointment.status === 'confirmado') && (
                <div className="grid grid-cols-2 gap-2">
                  {selectedAppointment.status === 'agendado' && (
                    <button
                      onClick={() => handleStatusChange('confirmado')}
                      className="btn-primary text-sm py-2.5"
                    >
                      <UserCheck className="w-4 h-4" />
                      Confirmar
                    </button>
                  )}
                  <button
                    onClick={() => handleStatusChange('concluido')}
                    className="btn-success text-sm py-2.5"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Concluir
                  </button>
                  <button
                    onClick={() => handleStatusChange('nao_compareceu')}
                    className="btn-secondary text-sm py-2.5"
                  >
                    <XCircle className="w-4 h-4" />
                    Não Compareceu
                  </button>
                  <button
                    onClick={() => handleStatusChange('cancelado')}
                    className="btn-danger text-sm py-2.5"
                  >
                    <Ban className="w-4 h-4" />
                    Cancelar
                  </button>
                </div>
              )}
            </div>
          );
        })()}
      </Modal>
    </div>
  );
}

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <Icon className="w-4 h-4 text-gray-400 flex-shrink-0" />
      <div className="min-w-0">
        <span className="text-xs text-gray-400">{label}</span>
        <p className="text-sm text-gray-700 font-medium truncate">{value}</p>
      </div>
    </div>
  );
}
