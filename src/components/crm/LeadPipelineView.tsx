/**
 * @license
 * WerkOS v1.7 - Pipeline y Bandeja Omnicanal de Leads & CRM
 * Captación en tiempo real desde Meta Lead Ads, Instagram Direct, Facebook y WhatsApp.
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
  GitMerge,
  Search,
  Filter,
  Sparkles,
  MessageSquare,
  Calendar,
  Clock,
  MapPin,
  Phone,
  Mail,
  DollarSign,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Plus,
  RefreshCw,
  X,
  Share2,
  ChevronRight,
  Building,
  User,
  Ruler,
  Bluetooth,
  Send,
  ExternalLink,
  Bot,
  Zap,
  Layers,
  ChevronDown,
} from 'lucide-react';
import {
  Lead,
  OrigenLead,
  EstadoLead,
  LeadKanbanColumn,
  CrmFunnelMetric,
  LeadActivityLog,
} from '../../types/crm';
import { leadService } from '../../services/leadService';
import { ActiveTab } from '../navigation/TopBar';

interface LeadPipelineViewProps {
  onNavigateTab?: (tab: ActiveTab) => void;
  onSelectLeadForQuote?: (lead: Lead) => void;
}

const KANBAN_COLUMNS: LeadKanbanColumn[] = [
  {
    id: 'nuevo_prospecto',
    titulo: 'Nuevo Lead',
    subtitulo: 'Entrantes sin calificar',
    badgeColor: 'bg-rose-100 text-rose-800 border-rose-200',
    borderColor: 'border-rose-200',
    headerBg: 'bg-rose-50/70',
  },
  {
    id: 'cotizado_bot',
    titulo: 'Presupuesto Enviado',
    subtitulo: 'Cotizado por Bot IA / WhatsApp',
    badgeColor: 'bg-amber-100 text-amber-800 border-amber-200',
    borderColor: 'border-amber-200',
    headerBg: 'bg-amber-50/70',
  },
  {
    id: 'visita_agendada',
    titulo: 'Medición Agendada',
    subtitulo: 'Cuadrilla & Láser Bosch asignado',
    badgeColor: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    borderColor: 'border-indigo-200',
    headerBg: 'bg-indigo-50/70',
  },
  {
    id: 'convertido',
    titulo: 'Venta Cerrada',
    subtitulo: 'Seña abonada & Orden a taller',
    badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    borderColor: 'border-emerald-200',
    headerBg: 'bg-emerald-50/70',
  },
];

export const LeadPipelineView: React.FC<LeadPipelineViewProps> = ({
  onNavigateTab,
  onSelectLeadForQuote,
}) => {
  const [leads, setLeads] = useState<Lead[]>(leadService.getLeads());
  const [metrics, setMetrics] = useState<CrmFunnelMetric>(leadService.getFunnelMetrics());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrigen, setSelectedOrigen] = useState<'todos' | OrigenLead>('todos');
  const [selectedSucursal, setSelectedSucursal] = useState<string>('todas');

  // Modals
  const [selectedLeadDetails, setSelectedLeadDetails] = useState<Lead | null>(null);
  const [botModalLead, setBotModalLead] = useState<Lead | null>(null);
  const [visitModalLead, setVisitModalLead] = useState<Lead | null>(null);
  const [isNewLeadModalOpen, setIsNewLeadModalOpen] = useState(false);

  // Form states for Visit Modal
  const [visitFecha, setVisitFecha] = useState(
    new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString().split('T')[0]
  );
  const [visitHora, setVisitHora] = useState('10:00 AM');
  const [visitOperario, setVisitOperario] = useState('Carlos Gómez (Técnico Láser Bosch)');
  const [visitPatente, setVisitPatente] = useState('AF 892 PL (Renault Kangoo)');

  // Form state for New Lead Modal
  const [newLeadName, setNewLeadName] = useState('');
  const [newLeadPhone, setNewLeadPhone] = useState('');
  const [newLeadEmail, setNewLeadEmail] = useState('');
  const [newLeadOrigen, setNewLeadOrigen] = useState<OrigenLead>('instagram_ads');
  const [newLeadProduct, setNewLeadProduct] = useState('Cortinas Roller Blackout');
  const [newLeadVanos, setNewLeadVanos] = useState(2);
  const [newLeadMonto, setNewLeadMonto] = useState(420000);
  const [newLeadZona, setNewLeadZona] = useState('Nordelta');
  const [newLeadSucursal, setNewLeadSucursal] = useState('suc-nordelta');

  // Notification toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = leadService.subscribe(() => {
      setLeads(leadService.getLeads());
      setMetrics(leadService.getFunnelMetrics());
    });
    return unsubscribe;
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Filtered Leads
  const filteredLeads = useMemo(() => {
    return leads.filter((lead) => {
      if (selectedOrigen !== 'todos' && lead.origen !== selectedOrigen) return false;
      if (selectedSucursal !== 'todas' && lead.sucursal_asignada_id !== selectedSucursal)
        return false;
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesName = lead.nombre_cliente.toLowerCase().includes(query);
        const matchesPhone = lead.telefono.toLowerCase().includes(query);
        const matchesProduct = (lead.producto_interes || '').toLowerCase().includes(query);
        const matchesZona = (lead.zona_geografica || '').toLowerCase().includes(query);
        if (!matchesName && !matchesPhone && !matchesProduct && !matchesZona) return false;
      }
      return true;
    });
  }, [leads, selectedOrigen, selectedSucursal, searchQuery]);

  // Origin Badge Helper
  const renderOriginBadge = (origen: OrigenLead) => {
    switch (origen) {
      case 'instagram_ads':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-gradient-to-r from-purple-500/10 via-pink-500/10 to-amber-500/10 text-pink-700 border border-pink-300">
            <span className="w-1.5 h-1.5 rounded-full bg-pink-500 animate-pulse" />
            Instagram Ads
          </span>
        );
      case 'instagram_dm':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-purple-50 text-purple-700 border border-purple-200">
            Instagram DM
          </span>
        );
      case 'facebook_lead':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-200">
            Facebook Lead
          </span>
        );
      case 'whatsapp':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
            WhatsApp
          </span>
        );
      case 'google_business':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-cyan-50 text-cyan-700 border border-cyan-200">
            Google Maps
          </span>
        );
      case 'manual':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-slate-100 text-slate-700 border border-slate-200">
            Carga Manual
          </span>
        );
    }
  };

  // Handlers
  const handleTriggerBotQuote = (lead: Lead) => {
    leadService.derivarABotIACotizar(lead.id);
    showToast(`🤖 Presupuesto preliminar enviado por WhatsApp a ${lead.nombre_cliente}`);
    setBotModalLead(null);
  };

  const handleConfirmVisit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!visitModalLead) return;

    leadService.agendarVisitaTecnica(
      visitModalLead.id,
      visitFecha,
      visitHora,
      visitOperario,
      visitPatente
    );
    showToast(`🗓️ Visita técnica con láser agendada para ${visitModalLead.nombre_cliente}`);
    setVisitModalLead(null);
  };

  const handleSimulateLead = () => {
    const newLead = leadService.simulateIncomingMetaLead();
    showToast(`⚡ ¡Nuevo prospecto capturado desde Instagram Ads! (${newLead.nombre_cliente})`);
  };

  const handleCreateNewLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLeadName.trim()) return;

    leadService.addLead({
      empresa_id: 'empresa-default',
      nombre_cliente: newLeadName,
      telefono: newLeadPhone || '+54 9 11 0000-0000',
      email: newLeadEmail || 'lead@ejemplo.com',
      origen: newLeadOrigen,
      estado: 'nuevo_prospecto',
      monto_estimado: newLeadMonto,
      conversacion_id: `conv-man-${Date.now()}`,
      sucursal_asignada_id: newLeadSucursal,
      producto_interes: newLeadProduct,
      ambientes_o_vanos: newLeadVanos,
      zona_geografica: newLeadZona,
      notas: 'Cargado manualmente desde la consola de CRM',
    });

    showToast(`✅ Prospecto ${newLeadName} creado exitosamente`);
    setIsNewLeadModalOpen(false);
    setNewLeadName('');
    setNewLeadPhone('');
    setNewLeadEmail('');
  };

  return (
    <div className="min-h-screen bg-slate-50/70 pb-20">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3.5 rounded-2xl shadow-2xl border border-pink-500/40 flex items-center gap-3 animate-in fade-in slide-in-from-bottom-4 duration-200">
          <Sparkles className="w-5 h-5 text-pink-400 shrink-0" />
          <span className="text-xs font-bold">{toastMessage}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* Top Header & Context Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-xs relative overflow-hidden">
          <div className="absolute top-0 right-0 -mt-10 -mr-10 w-72 h-72 bg-gradient-to-br from-pink-500/10 to-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2.5">
                <div className="h-10 w-10 rounded-2xl bg-gradient-to-tr from-pink-600 via-purple-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-pink-600/20">
                  <Share2 className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                      Captación Omnicanal de Leads & CRM
                    </h1>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-pink-100 text-pink-800 border border-pink-200">
                      Meta Ads v1.7
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 font-medium">
                    Recepción en tiempo real de Instagram Ads, DMs y WhatsApp con cotización por Bot IA y agendamiento con telémetro Bosch.
                  </p>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleSimulateLead}
                className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white font-bold text-xs shadow-md shadow-pink-600/20 transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5 text-amber-300" />
                <span>Simular Lead Meta (En Vivo)</span>
              </button>

              <button
                type="button"
                onClick={() => setIsNewLeadModalOpen(true)}
                className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Nuevo Prospecto</span>
              </button>

              {onNavigateTab && (
                <button
                  type="button"
                  onClick={() => onNavigateTab('integraciones')}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Conector Meta</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>

          {/* CRM Metric Tiles Bar */}
          <div className="mt-6 pt-5 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
            <div className="p-3 rounded-2xl bg-slate-50/80 border border-slate-100">
              <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider">
                Total Prospectos
              </span>
              <span className="text-base font-black text-slate-900 font-mono">
                {metrics.totalLeads} leads
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-rose-50/60 border border-rose-100">
              <span className="text-rose-600 block text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                Nuevos Hoy
              </span>
              <span className="text-base font-black text-rose-700 font-mono">
                +{metrics.nuevosHoy} entrantes
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-amber-50/60 border border-amber-100">
              <span className="text-amber-700 block text-[10px] font-bold uppercase tracking-wider">
                Cotizados por Bot IA
              </span>
              <span className="text-base font-black text-amber-800 font-mono">
                {metrics.cotizadosPorBot} enviados
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-indigo-50/60 border border-indigo-100">
              <span className="text-indigo-700 block text-[10px] font-bold uppercase tracking-wider">
                Mediciones Agendadas
              </span>
              <span className="text-base font-black text-indigo-800 font-mono">
                {metrics.visitasAgendadas} obras
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-emerald-50/60 border border-emerald-100">
              <span className="text-emerald-700 block text-[10px] font-bold uppercase tracking-wider">
                Ventas Cerradas
              </span>
              <span className="text-base font-black text-emerald-800 font-mono">
                {metrics.ventasCerradas} ({metrics.tasaConversionPorcentaje}%)
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-slate-900 text-white border border-slate-800">
              <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider">
                Pipeline Activo
              </span>
              <span className="text-base font-black text-emerald-400 font-mono">
                ${metrics.pipelineValorTotal.toLocaleString('es-AR')}
              </span>
            </div>
          </div>
        </div>

        {/* Filters and Search Bar */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-3">
          {/* Origin filter pills */}
          <div className="flex items-center gap-1.5 p-1 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-x-auto w-full md:w-auto">
            <button
              type="button"
              onClick={() => setSelectedOrigen('todos')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                selectedOrigen === 'todos'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Todos ({leads.length})
            </button>
            <button
              type="button"
              onClick={() => setSelectedOrigen('instagram_ads')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1 ${
                selectedOrigen === 'instagram_ads'
                  ? 'bg-pink-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <span>Instagram Ads</span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedOrigen('instagram_dm')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                selectedOrigen === 'instagram_dm'
                  ? 'bg-purple-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <span>IG Direct</span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedOrigen('facebook_lead')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                selectedOrigen === 'facebook_lead'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <span>Facebook</span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedOrigen('whatsapp')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                selectedOrigen === 'whatsapp'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <span>WhatsApp</span>
            </button>
          </div>

          {/* Search & Branch filter */}
          <div className="flex items-center gap-2.5 w-full md:w-auto">
            <select
              value={selectedSucursal}
              onChange={(e) => setSelectedSucursal(e.target.value)}
              className="px-3 py-2 bg-white rounded-xl border border-slate-200 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-pink-500/20"
            >
              <option value="todas">Todas las Sucursales</option>
              <option value="suc-nordelta">Sucursal Nordelta</option>
              <option value="suc-belgrano">Sucursal Belgrano</option>
              <option value="suc-pilar">Sucursal Pilar</option>
              <option value="suc-cordoba">Sucursal Córdoba</option>
            </select>

            <div className="relative flex-1 md:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Buscar prospecto, zona o tela..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-white rounded-xl border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-pink-500/20"
              />
            </div>
          </div>
        </div>

        {/* KANBAN BOARD */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
          {KANBAN_COLUMNS.map((col) => {
            const colLeads = filteredLeads.filter((l) => l.estado === col.id);
            const totalColMonto = colLeads.reduce((acc, c) => acc + (c.monto_estimado || 0), 0);

            return (
              <div
                key={col.id}
                className="bg-slate-100/70 rounded-3xl border border-slate-200/80 p-3.5 flex flex-col space-y-3"
              >
                {/* Column Header */}
                <div className={`p-3 rounded-2xl ${col.headerBg} border ${col.borderColor} space-y-1`}>
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                      <span>{col.titulo}</span>
                    </h3>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${col.badgeColor}`}>
                      {colLeads.length}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 font-medium">
                    <span>{col.subtitulo}</span>
                    <span className="font-mono font-bold text-slate-700">
                      ${totalColMonto.toLocaleString('es-AR')}
                    </span>
                  </div>
                </div>

                {/* Cards Container */}
                <div className="space-y-3 min-h-[350px]">
                  {colLeads.length === 0 ? (
                    <div className="p-6 text-center rounded-2xl border border-dashed border-slate-300 text-slate-400 text-xs flex flex-col items-center justify-center gap-1 bg-white/50">
                      <Clock className="w-5 h-5 text-slate-300 mb-1" />
                      <span>No hay prospectos en esta etapa</span>
                    </div>
                  ) : (
                    colLeads.map((lead) => (
                      <div
                        key={lead.id}
                        className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-xs hover:shadow-md hover:border-slate-300 transition-all space-y-3 relative group"
                      >
                        {/* Top info: Origin & Estimation */}
                        <div className="flex items-center justify-between gap-2">
                          {renderOriginBadge(lead.origen)}
                          <span className="text-xs font-mono font-black text-slate-900">
                            ${lead.monto_estimado.toLocaleString('es-AR')}
                          </span>
                        </div>

                        {/* Customer & Product details */}
                        <div className="space-y-1">
                          <h4
                            onClick={() => setSelectedLeadDetails(lead)}
                            className="text-xs font-black text-slate-900 hover:text-indigo-600 transition-colors cursor-pointer flex items-center justify-between"
                          >
                            <span>{lead.nombre_cliente}</span>
                            <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                          </h4>

                          <p className="text-[11px] font-medium text-slate-700 line-clamp-1">
                            {lead.producto_interes || 'Cortinas Roller'}
                          </p>

                          {lead.ambientes_o_vanos && (
                            <span className="text-[10px] text-slate-400 block font-medium">
                              {lead.ambientes_o_vanos} vanos solicitados • {lead.zona_geografica || 'CABA / GBA'}
                            </span>
                          )}
                        </div>

                        {/* Bot activity or appointment status */}
                        {lead.estado === 'visita_agendada' && lead.fecha_visita_agendada && (
                          <div className="p-2 rounded-xl bg-indigo-50/80 border border-indigo-100 text-[10px] text-indigo-900 space-y-0.5">
                            <div className="flex items-center gap-1 font-bold">
                              <Calendar className="w-3 h-3 text-indigo-600" />
                              <span>{lead.fecha_visita_agendada} • {lead.hora_visita_agendada || '10:00'}</span>
                            </div>
                            <div className="text-[9px] text-indigo-700 flex items-center gap-1">
                              <Ruler className="w-2.5 h-2.5 text-indigo-500" />
                              <span>{lead.operario_visita_nombre || 'Técnico Relevador'}</span>
                            </div>
                          </div>
                        )}

                        {lead.ultimo_mensaje_bot && lead.estado !== 'visita_agendada' && (
                          <div className="p-2 rounded-xl bg-slate-50 border border-slate-100 text-[10px] text-slate-600 line-clamp-2">
                            <span className="font-bold text-slate-700">Bot: </span>
                            {lead.ultimo_mensaje_bot}
                          </div>
                        )}

                        {/* Fast Action Buttons according to workflow stage */}
                        <div className="pt-2 border-t border-slate-100 flex flex-col gap-1.5">
                          {lead.estado === 'nuevo_prospecto' && (
                            <button
                              type="button"
                              onClick={() => setBotModalLead(lead)}
                              className="w-full py-1.5 px-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-[11px] font-bold shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <Bot className="w-3.5 h-3.5" />
                              <span>Derivar a Bot IA para Cotizar</span>
                            </button>
                          )}

                          {lead.estado === 'cotizado_bot' && (
                            <button
                              type="button"
                              onClick={() => setVisitModalLead(lead)}
                              className="w-full py-1.5 px-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <Calendar className="w-3.5 h-3.5" />
                              <span>Agendar Visita Técnica (Láser)</span>
                            </button>
                          )}

                          {lead.estado === 'visita_agendada' && (
                            <button
                              type="button"
                              onClick={() => {
                                leadService.updateLead(lead.id, { estado: 'convertido' });
                                showToast(`🎉 ¡Venta cerrada para ${lead.nombre_cliente}!`);
                              }}
                              className="w-full py-1.5 px-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Convertir a Venta Cerrada</span>
                            </button>
                          )}

                          <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
                            <span className="flex items-center gap-1">
                              <Phone className="w-2.5 h-2.5" />
                              {lead.telefono}
                            </span>
                            <button
                              type="button"
                              onClick={() => setSelectedLeadDetails(lead)}
                              className="text-indigo-600 hover:underline font-bold"
                            >
                              Detalles
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ================================================================= */}
      {/* MODAL 1: DERIVAR A BOT IA PARA COTIZAR                            */}
      {/* ================================================================= */}
      {botModalLead && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 border border-slate-200 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="h-9 w-9 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center">
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900">
                    Derivar Prospecto a Bot IA Vendedor
                  </h3>
                  <p className="text-[11px] text-slate-400 font-medium">
                    Envío de plantilla interactiva con cálculo de vanos por WhatsApp
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setBotModalLead(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <div className="font-bold text-slate-800">
                  Destinatario: {botModalLead.nombre_cliente}
                </div>
                <div className="text-slate-500">Canal: {botModalLead.telefono} (WhatsApp)</div>
                <div className="text-slate-500">
                  Producto de interés: {botModalLead.producto_interes || 'Cortinas Roller'}
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-emerald-50/60 border border-emerald-200 text-emerald-900 space-y-2">
                <span className="font-bold text-[11px] block uppercase tracking-wider text-emerald-800">
                  Mensaje que se enviará automáticamente:
                </span>
                <p className="text-xs leading-relaxed italic bg-white p-3 rounded-xl border border-emerald-200 text-slate-800">
                  &quot;¡Hola {botModalLead.nombre_cliente.split(' ')[0]}! 👋 Gracias por tu consulta desde{' '}
                  {botModalLead.origen === 'instagram_ads' ? 'Instagram' : 'nuestras redes'}. Para tus{' '}
                  {botModalLead.ambientes_o_vanos || 2} vanos de{' '}
                  {botModalLead.producto_interes || 'Cortinas Roller'}, el valor estimado es de{' '}
                  <strong className="text-emerald-700">
                    ${botModalLead.monto_estimado.toLocaleString('es-AR')}
                  </strong>{' '}
                  (con tela blackout/sunscreen y accesorios de aluminio). ¿Te gustaría que coordinemos
                  una visita técnica para medir con láser Bosch sin costo?&quot;
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setBotModalLead(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => handleTriggerBotQuote(botModalLead)}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-md shadow-emerald-600/20 flex items-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Enviar Presupuesto por WhatsApp</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* MODAL 2: AGENDAR VISITA TÉCNICA (LÁSER BOSCH)                     */}
      {/* ================================================================= */}
      {visitModalLead && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 border border-slate-200 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="h-9 w-9 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-200 flex items-center justify-center">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900">
                    Agendar Visita Técnica en Obra
                  </h3>
                  <p className="text-[11px] text-slate-400 font-medium">
                    Asignación de cuadrilla y telémetro láser Bosch BLE
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setVisitModalLead(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmVisit} className="space-y-4 text-xs">
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <div className="font-bold text-slate-800">
                  Cliente: {visitModalLead.nombre_cliente}
                </div>
                <div className="text-slate-500">
                  Dirección: {visitModalLead.direccion_aproximada || visitModalLead.zona_geografica}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-700">Fecha de Visita</label>
                  <input
                    type="date"
                    value={visitFecha}
                    onChange={(e) => setVisitFecha(e.target.value)}
                    required
                    className="w-full px-3 py-2 bg-white rounded-xl border border-slate-200 text-xs text-slate-900 font-medium"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-700">Franja Horaria</label>
                  <select
                    value={visitHora}
                    onChange={(e) => setVisitHora(e.target.value)}
                    className="w-full px-3 py-2 bg-white rounded-xl border border-slate-200 text-xs text-slate-900 font-medium"
                  >
                    <option value="09:30 AM">09:30 AM (Mañana)</option>
                    <option value="11:00 AM">11:00 AM (Mañana)</option>
                    <option value="14:30 PM">14:30 PM (Tarde)</option>
                    <option value="16:30 PM">16:30 PM (Tarde)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700">
                  Técnico Relevador & Cuadrilla
                </label>
                <select
                  value={visitOperario}
                  onChange={(e) => setVisitOperario(e.target.value)}
                  className="w-full px-3 py-2 bg-white rounded-xl border border-slate-200 text-xs text-slate-900 font-medium"
                >
                  <option value="Carlos Gómez (Técnico Láser Bosch)">
                    Carlos Gómez (Bosch GLM 50 C Bluetooth)
                  </option>
                  <option value="Martín Varela (Técnico Relevador)">
                    Martín Varela (Bosch GLM 120 C con Visor)
                  </option>
                  <option value="Lucas Silva (Instalador Senior)">
                    Lucas Silva (Telémetro Digital)
                  </option>
                </select>
              </div>

              <div className="p-3 rounded-2xl bg-blue-50/70 border border-blue-200 text-blue-900 flex items-center gap-2.5">
                <Bluetooth className="w-4 h-4 text-blue-600 shrink-0" />
                <span className="text-[11px] leading-tight">
                  Las cotas milimétricas capturadas en obra se inyectarán de forma automática a WerkOS vía Bluetooth BLE.
                </span>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setVisitModalLead(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md shadow-indigo-600/20 flex items-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Confirmar & Notificar al Cliente</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* MODAL 3: DETALLES COMPLETOS DEL PROSPECTO & HISTORIAL             */}
      {/* ================================================================= */}
      {selectedLeadDetails && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-7 border border-slate-200 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 font-black text-sm">
                  {selectedLeadDetails.nombre_cliente.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900">
                    {selectedLeadDetails.nombre_cliente}
                  </h3>
                  <div className="flex items-center gap-2 mt-0.5">
                    {renderOriginBadge(selectedLeadDetails.origen)}
                    <span className="text-[10px] text-slate-400 font-mono">
                      ID: {selectedLeadDetails.id}
                    </span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLeadDetails(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Data Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="text-slate-400 text-[10px] font-bold uppercase">Contacto Directo</span>
                <div className="font-bold text-slate-800 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{selectedLeadDetails.telefono}</span>
                </div>
                <div className="text-slate-600 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-indigo-600" />
                  <span>{selectedLeadDetails.email}</span>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="text-slate-400 text-[10px] font-bold uppercase">Ubicación & Sucursal</span>
                <div className="font-bold text-slate-800 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-rose-600" />
                  <span>{selectedLeadDetails.zona_geografica || 'CABA / GBA'}</span>
                </div>
                <div className="text-slate-500 text-[11px]">
                  Sucursal asignada: {selectedLeadDetails.sucursal_asignada_id.toUpperCase()}
                </div>
              </div>
            </div>

            {/* Product and Campaign Info */}
            <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-700">Producto de Interés:</span>
                <span className="font-bold text-slate-900 font-mono text-sm text-emerald-700">
                  ${selectedLeadDetails.monto_estimado.toLocaleString('es-AR')}
                </span>
              </div>
              <p className="text-slate-800 font-medium">
                {selectedLeadDetails.producto_interes}
              </p>
              {selectedLeadDetails.medidas_aproximadas && (
                <p className="text-slate-500 text-[11px]">
                  Medidas preliminares: {selectedLeadDetails.medidas_aproximadas}
                </p>
              )}
              {selectedLeadDetails.nombre_campana_meta && (
                <div className="pt-2 border-t border-slate-200/80 text-[11px] text-pink-700 font-medium flex items-center gap-1.5">
                  <Share2 className="w-3 h-3 text-pink-500" />
                  <span>Campaña Meta: {selectedLeadDetails.nombre_campana_meta}</span>
                </div>
              )}
            </div>

            {/* Activity History Logs */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Línea de Tiempo & Trazabilidad Omnicanal
              </h4>
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {leadService.getLogsForLead(selectedLeadDetails.id).map((log) => (
                  <div
                    key={log.id}
                    className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs flex items-start gap-2.5"
                  >
                    <div className="w-2 h-2 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                    <div className="space-y-0.5">
                      <p className="text-slate-800 font-medium text-[11px]">{log.descripcion}</p>
                      <span className="text-[10px] text-slate-400">
                        {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {log.autor}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Modal Bottom Buttons */}
            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSelectedLeadDetails(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Cerrar
              </button>
              {selectedLeadDetails.estado === 'nuevo_prospecto' && (
                <button
                  type="button"
                  onClick={() => {
                    const l = selectedLeadDetails;
                    setSelectedLeadDetails(null);
                    setBotModalLead(l);
                  }}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer"
                >
                  Derivar a Bot IA
                </button>
              )}
              {selectedLeadDetails.estado === 'cotizado_bot' && (
                <button
                  type="button"
                  onClick={() => {
                    const l = selectedLeadDetails;
                    setSelectedLeadDetails(null);
                    setVisitModalLead(l);
                  }}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs cursor-pointer"
                >
                  Agendar Visita
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* MODAL 4: NUEVO PROSPECTO MANUAL                                   */}
      {/* ================================================================= */}
      {isNewLeadModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 border border-slate-200 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="h-9 w-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
                  <Plus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900">
                    Cargar Nuevo Prospecto Manual
                  </h3>
                  <p className="text-[11px] text-slate-400 font-medium">
                    Ingreso directo al Pipeline de Ventas
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsNewLeadModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateNewLead} className="space-y-3.5 text-xs">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700">Nombre del Cliente *</label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Laura Santillán"
                  value={newLeadName}
                  onChange={(e) => setNewLeadName(e.target.value)}
                  className="w-full px-3 py-2 bg-white rounded-xl border border-slate-200 text-xs text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-700">Teléfono / WhatsApp</label>
                  <input
                    type="text"
                    placeholder="+54 9 11 4000-0000"
                    value={newLeadPhone}
                    onChange={(e) => setNewLeadPhone(e.target.value)}
                    className="w-full px-3 py-2 bg-white rounded-xl border border-slate-200 text-xs text-slate-900"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-700">Email</label>
                  <input
                    type="email"
                    placeholder="cliente@ejemplo.com"
                    value={newLeadEmail}
                    onChange={(e) => setNewLeadEmail(e.target.value)}
                    className="w-full px-3 py-2 bg-white rounded-xl border border-slate-200 text-xs text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-700">Canal de Origen</label>
                  <select
                    value={newLeadOrigen}
                    onChange={(e) => setNewLeadOrigen(e.target.value as OrigenLead)}
                    className="w-full px-3 py-2 bg-white rounded-xl border border-slate-200 text-xs text-slate-900"
                  >
                    <option value="instagram_ads">Instagram Ads</option>
                    <option value="instagram_dm">Instagram DM</option>
                    <option value="facebook_lead">Facebook Lead</option>
                    <option value="whatsapp">WhatsApp</option>
                    <option value="google_business">Google Maps</option>
                    <option value="manual">Carga Manual</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-700">Sucursal Asignada</label>
                  <select
                    value={newLeadSucursal}
                    onChange={(e) => setNewLeadSucursal(e.target.value)}
                    className="w-full px-3 py-2 bg-white rounded-xl border border-slate-200 text-xs text-slate-900"
                  >
                    <option value="suc-nordelta">Sucursal Nordelta</option>
                    <option value="suc-belgrano">Sucursal Belgrano</option>
                    <option value="suc-pilar">Sucursal Pilar</option>
                    <option value="suc-cordoba">Sucursal Córdoba</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700">Producto de Interés</label>
                <input
                  type="text"
                  placeholder="Ej: Cortinas Roller Blackout Motorizadas"
                  value={newLeadProduct}
                  onChange={(e) => setNewLeadProduct(e.target.value)}
                  className="w-full px-3 py-2 bg-white rounded-xl border border-slate-200 text-xs text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-700">Vanos Solicitados</label>
                  <input
                    type="number"
                    min={1}
                    value={newLeadVanos}
                    onChange={(e) => setNewLeadVanos(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-white rounded-xl border border-slate-200 text-xs text-slate-900"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-700">Monto Estimado ($)</label>
                  <input
                    type="number"
                    step={10000}
                    value={newLeadMonto}
                    onChange={(e) => setNewLeadMonto(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-white rounded-xl border border-slate-200 text-xs text-slate-900 font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsNewLeadModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-md flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Guardar Prospecto</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
