// ========================================
// AgendaPro - Analytics Service
// ========================================

import type { Appointment, Service } from '../types';

export interface DashboardMetrics {
  totalRevenue: number;
  projectedRevenue: number;
  averageTicket: number;
  attendanceRate: number;
  cancellationRate: number;
  growthRate: number; // Comparação com mês anterior
  topServices: { name: string; count: number; revenue: number }[];
  dailyRevenue: { date: string; amount: number }[];
  topClientId: string;
  maxVisits: number;
}

export const analyticsService = {
  /**
   * Calcula as métricas principais para o dashboard
   */
  calculateMetrics(
    appointments: Appointment[], 
    services: Service[], 
    targetMonth: string // YYYY-MM
  ): DashboardMetrics {
    const monthApts = appointments.filter(a => a.date.startsWith(targetMonth));
    
    // Mês anterior para cálculo de crescimento
    const date = new Date(targetMonth + '-01');
    date.setMonth(date.getMonth() - 1);
    const prevMonth = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const prevMonthApts = appointments.filter(a => a.date.startsWith(prevMonth));

    const getRevenue = (apts: Appointment[]) => {
      return apts
        .filter(a => a.status === 'concluido')
        .reduce((sum, a) => {
          const s = services.find(srv => srv.id === a.serviceId);
          return sum + (s?.price || 0);
        }, 0);
    };

    const totalRevenue = getRevenue(monthApts);
    const prevRevenue = getRevenue(prevMonthApts);
    
    const projectedRevenue = monthApts
      .filter(a => a.status === 'agendado' || a.status === 'confirmado')
      .reduce((sum, a) => {
        const s = services.find(srv => srv.id === a.serviceId);
        return sum + (s?.price || 0);
      }, 0);

    const completedCount = monthApts.filter(a => a.status === 'concluido').length;
    const averageTicket = completedCount > 0 ? totalRevenue / completedCount : 0;

    const missedCount = monthApts.filter(a => a.status === 'nao_compareceu').length;
    const cancelledCount = monthApts.filter(a => a.status === 'cancelado').length;
    
    const totalConcluded = completedCount + missedCount;
    const attendanceRate = totalConcluded > 0 ? (completedCount / totalConcluded) * 100 : 0;
    const cancellationRate = monthApts.length > 0 ? (cancelledCount / monthApts.length) * 100 : 0;

    const growthRate = prevRevenue > 0 ? ((totalRevenue - prevRevenue) / prevRevenue) * 100 : 0;

    // Top Services
    const serviceMap: Record<string, { count: number; revenue: number }> = {};
    monthApts.filter(a => a.status === 'concluido').forEach(a => {
      const s = services.find(srv => srv.id === a.serviceId);
      if (s) {
        if (!serviceMap[s.name]) serviceMap[s.name] = { count: 0, revenue: 0 };
        serviceMap[s.name].count++;
        serviceMap[s.name].revenue += s.price;
      }
    });

    const topServices = Object.entries(serviceMap)
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    // Daily Revenue
    const dailyMap: Record<string, number> = {};
    monthApts.filter(a => a.status === 'concluido').forEach(a => {
      const s = services.find(srv => srv.id === a.serviceId);
      dailyMap[a.date] = (dailyMap[a.date] || 0) + (s?.price || 0);
    });

    const dailyRevenue = Object.entries(dailyMap)
      .map(([date, amount]) => ({ date, amount }))
      .sort((a, b) => a.date.localeCompare(b.date));

    // Top Client
    const clientMap: Record<string, number> = {};
    monthApts.filter(a => a.status === 'concluido').forEach(a => {
      clientMap[a.clientId] = (clientMap[a.clientId] || 0) + 1;
    });

    let topClientId = '';
    let maxVisits = 0;
    for (const [id, count] of Object.entries(clientMap)) {
      if (count > maxVisits) {
        maxVisits = count;
        topClientId = id;
      }
    }

    return {
      totalRevenue,
      projectedRevenue,
      averageTicket,
      attendanceRate,
      cancellationRate,
      growthRate,
      topServices,
      dailyRevenue,
      topClientId,
      maxVisits
    };
  }
};
