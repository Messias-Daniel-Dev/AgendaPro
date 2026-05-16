// ========================================
// AgendaPro - Settings Page
// ========================================

import { useState } from 'react';
import { useBusinessStore } from '../stores';
import { DAY_NAMES } from '../types';
import {
  Store, Scissors, Clock, Link2, Plus, Trash2,
  Save, Copy, ExternalLink, MessageCircle, CalendarDays
} from 'lucide-react';
import { toast } from '../components/ui/Toast';

export default function SettingsPage() {
  const business = useBusinessStore((s) => s.business);
  const updateBusiness = useBusinessStore((s) => s.updateBusiness);
  const addService = useBusinessStore((s) => s.addService);
  const updateService = useBusinessStore((s) => s.updateService);
  const removeService = useBusinessStore((s) => s.removeService);
  const connectGoogle = useBusinessStore((s) => s.connectGoogle);
  const disconnectGoogle = useBusinessStore((s) => s.disconnectGoogle);

  const [activeTab, setActiveTab] = useState<'business' | 'services' | 'schedule' | 'link' | 'whatsapp' | 'google'>('business');
  const [businessName, setBusinessName] = useState(business?.name || '');
  const [newServiceName, setNewServiceName] = useState('');
  const [newServiceDuration, setNewServiceDuration] = useState('30');
  const [newServicePrice, setNewServicePrice] = useState('50');
  const [intervalMin, setIntervalMin] = useState(String(business?.intervalMinutes || 10));
  const [webhookUrl, setWebhookUrl] = useState(business?.webhookUrl || '');
  const [msgConfirmation, setMsgConfirmation] = useState(business?.msgConfirmation || 'Olá {cliente}, seu agendamento para {servico} no dia {data} às {hora} está confirmado! ✅');
  const [msgReminder, setMsgReminder] = useState(business?.msgReminder || 'Olá {cliente}, lembrando do seu agendamento hoje às {hora} para {servico}. Até logo! ⏱️');
  const [syncGoogleEnabled, setSyncGoogleEnabled] = useState(business?.syncGoogleEnabled || false);

  const tabs = [
    { id: 'business' as const, icon: Store, label: 'Negócio' },
    { id: 'services' as const, icon: Scissors, label: 'Serviços' },
    { id: 'schedule' as const, icon: Clock, label: 'Horários' },
    { id: 'google' as const, icon: CalendarDays, label: 'Google Agenda' },
    { id: 'whatsapp' as const, icon: MessageCircle, label: 'WhatsApp' },
    { id: 'link' as const, icon: Link2, label: 'Link Público' },
  ];

  const handleSaveBusinessName = () => {
    if (!businessName.trim()) return;
    updateBusiness({ name: businessName.trim() });
    toast('Nome atualizado!');
  };

  const handleAddService = () => {
    if (!newServiceName.trim() || !business) return;
    addService({
      businessId: business.id,
      name: newServiceName.trim(),
      durationMinutes: parseInt(newServiceDuration) || 30,
      price: parseFloat(newServicePrice) || 0
    });
    setNewServiceName('');
    setNewServiceDuration('30');
    setNewServicePrice('50');
    toast('Serviço adicionado!');
  };

  const handleUpdateServiceDuration = (serviceId: string, duration: string) => {
    updateService(serviceId, { durationMinutes: parseInt(duration) || 30 });
  };

  const handleUpdateServicePrice = (serviceId: string, price: string) => {
    updateService(serviceId, { price: parseFloat(price) || 0 });
  };

  const handleRemoveService = (serviceId: string) => {
    removeService(serviceId);
    toast('Serviço removido');
  };

  const handleToggleDay = (dayOfWeek: number) => {
    if (!business) return;
    const newSchedule = business.schedule.map((s) =>
      s.dayOfWeek === dayOfWeek ? { ...s, enabled: !s.enabled } : s
    );
    updateBusiness({ schedule: newSchedule });
  };

  const handleUpdateDayTime = (dayOfWeek: number, field: 'startTime' | 'endTime', value: string) => {
    if (!business) return;
    const newSchedule = business.schedule.map((s) =>
      s.dayOfWeek === dayOfWeek ? { ...s, [field]: value } : s
    );
    updateBusiness({ schedule: newSchedule });
  };

  const handleSaveInterval = () => {
    updateBusiness({ intervalMinutes: parseInt(intervalMin) || 10 });
    toast('Intervalo atualizado!');
  };

  const handleSaveWhatsApp = () => {
    updateBusiness({ webhookUrl, msgConfirmation, msgReminder });
    toast('Automação salva!');
  };

  const handleSaveGoogleSync = () => {
    updateBusiness({ syncGoogleEnabled });
    toast('Configurações do Google atualizadas!');
  };

  const publicLink = business ? `${window.location.origin}/agendar/${business.publicSlug}` : '';

  const handleCopyLink = () => {
    navigator.clipboard.writeText(publicLink);
    toast('Link copiado!');
  };

  if (!business) return null;

  return (
    <div className="page-enter max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Configurações</h1>
        <p className="text-sm text-gray-500 mt-1">
          Gerencie as configurações do seu negócio
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 p-1 bg-gray-100 rounded-xl mb-6 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm animate-fade-in">
        {/* Business Tab */}
        {activeTab === 'business' && (
          <div className="p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Dados do Negócio</h2>
            <div className="space-y-4 max-w-md">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Nome do negócio
                </label>
                <input
                  type="text"
                  className="input-base"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                />
              </div>
              <button onClick={handleSaveBusinessName} className="btn-primary text-sm">
                <Save className="w-4 h-4" />
                Salvar
              </button>
            </div>
          </div>
        )}

        {/* Services Tab */}
        {activeTab === 'services' && (
          <div className="p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Serviços</h2>

            {/* Existing services */}
            <div className="space-y-2 mb-6">
              {business.services.map((service) => (
                <div
                  key={service.id}
                  className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 border border-gray-100"
                >
                  <Scissors className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  <span className="flex-1 text-sm font-medium text-gray-700">
                    {service.name}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-400 font-medium">R$</span>
                    <input
                      type="number"
                      className="w-20 px-2 py-1.5 rounded-lg border border-gray-200 bg-white text-sm text-center focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                      value={service.price || 0}
                      onChange={(e) => handleUpdateServicePrice(service.id, e.target.value)}
                      min={0}
                      step="0.01"
                    />
                    <div className="w-px h-4 bg-gray-200 mx-1"></div>
                    <input
                      type="number"
                      className="w-20 px-2 py-1.5 rounded-lg border border-gray-200 bg-white text-sm text-center focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                      value={service.durationMinutes}
                      onChange={(e) => handleUpdateServiceDuration(service.id, e.target.value)}
                      min={5}
                    />
                    <span className="text-xs text-gray-400">min</span>
                    <button
                      onClick={() => handleRemoveService(service.id)}
                      className="p-1.5 text-gray-400 hover:text-danger-500 hover:bg-danger-50 rounded-lg transition-all"
                      title="Remover serviço"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}

              {business.services.length === 0 && (
                <p className="text-sm text-gray-400 py-4 text-center">
                  Nenhum serviço cadastrado
                </p>
              )}
            </div>

            {/* Add service */}
            <div className="p-4 rounded-xl bg-primary-50/50 border border-primary-100">
              <h3 className="text-sm font-medium text-gray-700 mb-3">Adicionar serviço</h3>
              <div className="flex items-center gap-3">
                <input
                  type="text"
                  className="flex-1 px-3 py-2.5 rounded-lg border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                  placeholder="Nome do serviço"
                  value={newServiceName}
                  onChange={(e) => setNewServiceName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddService()}
                />
                <div className="relative w-28">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 font-medium">
                    R$
                  </span>
                  <input
                    type="number"
                    className="w-full pl-8 pr-3 py-2.5 rounded-lg border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                    value={newServicePrice}
                    onChange={(e) => setNewServicePrice(e.target.value)}
                    min={0}
                    step="0.01"
                  />
                </div>
                <div className="relative w-24">
                  <input
                    type="number"
                    className="w-full px-3 py-2.5 rounded-lg border border-gray-200 bg-white text-sm text-center focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                    value={newServiceDuration}
                    onChange={(e) => setNewServiceDuration(e.target.value)}
                    min={5}
                  />
                  <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-gray-400">
                    min
                  </span>
                </div>
                <button onClick={handleAddService} className="btn-primary text-sm py-2.5">
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Schedule Tab */}
        {activeTab === 'schedule' && (
          <div className="p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Horários de Funcionamento</h2>

            <div className="space-y-2 mb-6">
              {business.schedule.map((day) => (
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
                      onChange={() => handleToggleDay(day.dayOfWeek)}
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
                        onChange={(e) => handleUpdateDayTime(day.dayOfWeek, 'startTime', e.target.value)}
                        className="px-2 py-1.5 rounded-lg border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                      />
                      <span className="text-gray-400">às</span>
                      <input
                        type="time"
                        value={day.endTime}
                        onChange={(e) => handleUpdateDayTime(day.dayOfWeek, 'endTime', e.target.value)}
                        className="px-2 py-1.5 rounded-lg border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Interval */}
            <div className="p-4 rounded-xl bg-gray-50 border border-gray-100">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Clock className="w-4 h-4 inline mr-1.5" />
                Intervalo entre atendimentos
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  value={intervalMin}
                  onChange={(e) => setIntervalMin(e.target.value)}
                  className="w-20 px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm text-center focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                  min={0}
                  max={60}
                />
                <span className="text-sm text-gray-500">minutos</span>
                <button onClick={handleSaveInterval} className="btn-primary text-sm py-2">
                  <Save className="w-4 h-4" />
                  Salvar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Public Link Tab */}
        {activeTab === 'link' && (
          <div className="p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Link Público de Agendamento</h2>

            <div className="p-6 rounded-xl bg-gradient-to-br from-primary-50 to-indigo-50 border border-primary-100 mb-6">
              <p className="text-sm text-gray-600 mb-3">
                Compartilhe este link com seus clientes via WhatsApp, Instagram ou site:
              </p>
              <div className="flex items-center gap-2">
                <div className="flex-1 px-4 py-3 bg-white rounded-xl border border-primary-200 text-sm font-mono text-primary-700 truncate">
                  {publicLink}
                </div>
                <button onClick={handleCopyLink} className="btn-primary text-sm py-3">
                  <Copy className="w-4 h-4" />
                  Copiar
                </button>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <a
                href={publicLink}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary text-sm"
              >
                <ExternalLink className="w-4 h-4" />
                Abrir página
              </a>
            </div>

            <div className="mt-8 p-4 rounded-xl bg-gray-50 border border-gray-100">
              <h3 className="text-sm font-medium text-gray-700 mb-2">
                💡 Dicas de compartilhamento
              </h3>
              <ul className="space-y-1.5 text-sm text-gray-500">
                <li>• Cole o link na bio do Instagram</li>
                <li>• Envie no WhatsApp para clientes frequentes</li>
                <li>• Adicione ao Google Meu Negócio</li>
                <li>• Inclua em cartões de visita digitais</li>
              </ul>
            </div>
          </div>
        )}

        {/* Google Agenda Tab */}
        {activeTab === 'google' && (
          <div className="p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Sincronização com Google Agenda</h2>
            
            <div className="space-y-6 max-w-2xl">
              <div className="p-4 rounded-xl bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 flex items-start gap-3">
                <CalendarDays className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-medium text-blue-900 mb-1">Sincronização Bidirecional</h3>
                  <p className="text-sm text-blue-700/80 leading-relaxed">
                    Eventos pessoais criados no seu Google Agenda bloquearão horários no AgendaPro automaticamente. Da mesma forma, novos agendamentos do AgendaPro aparecerão no seu Google Agenda.
                  </p>
                </div>
              </div>

              <div className="p-6 rounded-xl border border-gray-200 bg-white shadow-sm flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-medium text-gray-900">Status da Integração</h4>
                  <p className="text-sm text-gray-500 mt-1">
                    {business.googleRefreshToken ? 'Conta conectada com sucesso.' : 'Nenhuma conta Google conectada.'}
                  </p>
                </div>
                {!business.googleRefreshToken ? (
                  <button 
                    onClick={connectGoogle}
                    className="btn-primary text-sm flex items-center gap-2 bg-blue-600 hover:bg-blue-700 border-none"
                  >
                    <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                    </svg>
                    Conectar Google
                  </button>
                ) : (
                  <button 
                    onClick={disconnectGoogle}
                    className="px-4 py-2 text-sm font-medium text-danger-600 bg-danger-50 rounded-lg hover:bg-danger-100 transition-colors"
                  >
                    Desconectar
                  </button>
                )}
              </div>

              {business.googleRefreshToken && (
                <div className="pt-4 border-t border-gray-100">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={syncGoogleEnabled}
                      onChange={(e) => setSyncGoogleEnabled(e.target.checked)}
                      className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    />
                    <span className="text-sm font-medium text-gray-700">
                      Habilitar bloqueio automático de horários
                    </span>
                  </label>
                  <p className="text-xs text-gray-500 mt-2 ml-7">
                    Ao ativar, a página pública irá verificar seu Google Agenda antes de mostrar os horários disponíveis.
                  </p>
                  
                  <div className="mt-6 ml-7">
                    <button onClick={handleSaveGoogleSync} className="btn-primary text-sm">
                      <Save className="w-4 h-4" />
                      Salvar Preferência
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* WhatsApp Tab */}
        {activeTab === 'whatsapp' && (
          <div className="p-6">
            <div className="flex flex-col lg:flex-row gap-8">
              {/* Form Side */}
              <div className="flex-1 space-y-6">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">Automação de Mensagens</h2>
                  <p className="text-sm text-gray-500 mt-1">
                    Personalize como seus clientes recebem as notificações via WhatsApp.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-100 flex items-start gap-3">
                  <div className="p-2 bg-white rounded-lg shadow-sm">
                    <MessageCircle className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div className="text-sm text-emerald-800">
                    <p className="font-medium">Integração via Webhook</p>
                    <p className="opacity-80">Conecte seu n8n ou ferramenta de automação para disparar as mensagens.</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      URL do Webhook
                    </label>
                    <input
                      type="url"
                      className="input-base"
                      placeholder="https://seu-n8n.com/webhook/agendapro"
                      value={webhookUrl}
                      onChange={(e) => setWebhookUrl(e.target.value)}
                    />
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="block text-sm font-medium text-gray-700">
                        Template: Confirmação de Agendamento
                      </label>
                      <div className="flex gap-1">
                        {['{cliente}', '{servico}', '{data}', '{hora}'].map(v => (
                          <button
                            key={v}
                            onClick={() => setMsgConfirmation(prev => prev + v)}
                            className="px-2 py-1 text-[10px] font-mono bg-gray-100 hover:bg-gray-200 text-gray-600 rounded transition-colors"
                          >
                            {v}
                          </button>
                        ))}
                      </div>
                    </div>
                    <textarea
                      className="input-base min-h-[120px] resize-none text-sm leading-relaxed"
                      value={msgConfirmation}
                      onChange={(e) => setMsgConfirmation(e.target.value)}
                    />
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="block text-sm font-medium text-gray-700">
                        Template: Lembrete (24h antes)
                      </label>
                      <div className="flex gap-1">
                        {['{cliente}', '{servico}', '{data}', '{hora}'].map(v => (
                          <button
                            key={v}
                            onClick={() => setMsgReminder(prev => prev + v)}
                            className="px-2 py-1 text-[10px] font-mono bg-gray-100 hover:bg-gray-200 text-gray-600 rounded transition-colors"
                          >
                            {v}
                          </button>
                        ))}
                      </div>
                    </div>
                    <textarea
                      className="input-base min-h-[120px] resize-none text-sm leading-relaxed"
                      value={msgReminder}
                      onChange={(e) => setMsgReminder(e.target.value)}
                    />
                  </div>
                </div>

                <button 
                  onClick={handleSaveWhatsApp} 
                  className="btn-primary w-full sm:w-auto shadow-lg shadow-primary-500/20"
                >
                  <Save className="w-4 h-4" />
                  Salvar Configurações
                </button>
              </div>

              {/* Preview Side */}
              <div className="w-full lg:w-[320px] flex-shrink-0">
                <div className="sticky top-6">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 text-center lg:text-left">
                    Preview em Tempo Real
                  </p>
                  
                  {/* Phone Mockup */}
                  <div className="relative mx-auto w-[280px] h-[560px] bg-gray-900 rounded-[3rem] border-[8px] border-gray-800 shadow-2xl overflow-hidden">
                    {/* Speaker */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-6 bg-gray-800 rounded-b-2xl z-20"></div>
                    
                    {/* Screen */}
                    <div className="absolute inset-0 bg-[#e5ddd5] pt-12 flex flex-col">
                      {/* WhatsApp Header */}
                      <div className="bg-[#075e54] p-3 flex items-center gap-3 text-white">
                        <div className="w-8 h-8 rounded-full bg-gray-300 flex-shrink-0" />
                        <div>
                          <p className="text-xs font-bold">AgendaPro Bot</p>
                          <p className="text-[10px] opacity-80">online</p>
                        </div>
                      </div>

                      {/* Chat Area */}
                      <div className="flex-1 p-3 overflow-y-auto space-y-4">
                        {/* Confirmation Bubble */}
                        <div className="max-w-[85%] bg-white rounded-xl rounded-tl-none p-2.5 shadow-sm relative text-xs text-gray-800 leading-relaxed animate-fade-in">
                          {msgConfirmation
                            .replace(/{cliente}/g, 'Ana Paula')
                            .replace(/{servico}/g, 'Corte & Hidratação')
                            .replace(/{data}/g, '20/05')
                            .replace(/{hora}/g, '14:30') || 'Digite sua mensagem...'}
                          <span className="block text-[9px] text-gray-400 text-right mt-1">14:30</span>
                        </div>

                        {/* Reminder Bubble */}
                        <div className="max-w-[85%] bg-white rounded-xl rounded-tl-none p-2.5 shadow-sm relative text-xs text-gray-800 leading-relaxed opacity-60">
                          {msgReminder
                            .replace(/{cliente}/g, 'Ana Paula')
                            .replace(/{servico}/g, 'Corte & Hidratação')
                            .replace(/{data}/g, '21/05')
                            .replace(/{hora}/g, '14:30') || 'Lembrete automático...'}
                          <span className="block text-[9px] text-gray-400 text-right mt-1">09:00</span>
                        </div>
                      </div>

                      {/* WhatsApp Input area */}
                      <div className="bg-[#f0f0f0] p-2 flex items-center gap-2">
                        <div className="flex-1 h-8 bg-white rounded-full" />
                        <div className="w-8 h-8 rounded-full bg-[#128c7e]" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
