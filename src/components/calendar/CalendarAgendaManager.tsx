import React, { useState, useMemo } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  User,
  Phone,
  MessageSquare,
  Compass,
  CheckCircle2,
  AlertCircle,
  Filter,
  ExternalLink,
  Plus,
  Truck,
  Share2,
  Navigation,
  Sparkles,
  Search,
  Smartphone,
} from 'lucide-react';
import { Pedido, Operario, ZonaGeografica } from '../../types/werkos';
import { werkosStore, TipoPlantillaWhatsApp } from '../../services/store';
import { pushNotificationService } from '../../services/pushNotificationService';
import { WhatsAppQuickModal } from '../whatsapp/WhatsAppQuickModal';
import { OrderDatesModal } from '../pipeline/OrderDatesModal';
import { SemaforoDemoraBadge } from '../demoras/SemaforoDemoraBadge';
import { SlaPromesaBadge } from '../pedidos/SlaPromesaBadge';
import { googleWorkspaceService } from '../../services/googleWorkspaceService';

interface CalendarAgendaManagerProps {
  pedidos: Pedido[];
  operarios: Operario[];
  onOpenPedidoDetails?: (pedidoId: string) => void;
}

type CalendarViewMode = 'mes' | 'semana' | 'dia' | 'ruta';

export const CalendarAgendaManager: React.FC<CalendarAgendaManagerProps> = ({
  pedidos,
  operarios,
  onOpenPedidoDetails,
}) => {
  const store = werkosStore.getState();

  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [viewMode, setViewMode] = useState<CalendarViewMode>('semana');
  const [selectedOperarioId, setSelectedOperarioId] = useState<string>('todos');
  const [selectedZona, setSelectedZona] = useState<string>('todas');
  const [selectedTipoEvento, setSelectedTipoEvento] = useState<'todos' | 'relevamiento' | 'instalacion'>('todos');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modals
  const [whatsappModalOpen, setWhatsappModalOpen] = useState(false);
  const [whatsappPedido, setWhatsappPedido] = useState<Pedido | null>(null);
  const [whatsappTemplate, setWhatsappTemplate] = useState<TipoPlantillaWhatsApp>('recordatorio_relevamiento');

  const [datesModalOpen, setDatesModalOpen] = useState(false);
  const [datesPedido, setDatesPedido] = useState<Pedido | null>(null);
  const [gcalSynced, setGcalSynced] = useState(false);

  // All relevant events compiled from pedidos
  interface CalendarEvent {
    id: string;
    pedido_id: string;
    pedido: Pedido;
    tipo: 'relevamiento' | 'instalacion';
    fecha: Date;
    fechaIso: string;
    titulo: string;
    cliente: string;
    direccion: string;
    zona: ZonaGeografica;
    operario_nombre: string;
    saldo: number;
    estado_pedido: string;
  }

  const events: CalendarEvent[] = useMemo(() => {
    const list: CalendarEvent[] = [];

    pedidos.forEach((p) => {
      // Relevamiento event
      if (p.fecha_relevamiento) {
        try {
          const d = new Date(p.fecha_relevamiento);
          if (!isNaN(d.getTime())) {
            list.push({
              id: `rel-${p.id}`,
              pedido_id: p.id,
              pedido: p,
              tipo: 'relevamiento',
              fecha: d,
              fechaIso: p.fecha_relevamiento,
              titulo: `📐 Medición Vano: ${p.cliente?.nombre || 'Cliente'}`,
              cliente: p.cliente?.nombre || 'Cliente Final',
              direccion: p.direccion_obra || 'Sin dirección',
              zona: p.zona_geografica || 'CABA',
              operario_nombre: p.instalador_nombre || p.creado_by_operario || 'Técnico Asignado',
              saldo: p.saldo_pendiente,
              estado_pedido: p.estado_logistico,
            });
          }
        } catch {
          // ignore invalid date
        }
      }

      // Instalacion event
      if (p.fecha_instalacion_pactada) {
        try {
          const d = new Date(p.fecha_instalacion_pactada);
          if (!isNaN(d.getTime())) {
            list.push({
              id: `inst-${p.id}`,
              pedido_id: p.id,
              pedido: p,
              tipo: 'instalacion',
              fecha: d,
              fechaIso: p.fecha_instalacion_pactada,
              titulo: `✨ Instalación Cortinas: ${p.cliente?.nombre || 'Cliente'}`,
              cliente: p.cliente?.nombre || 'Cliente Final',
              direccion: p.direccion_obra || 'Sin dirección',
              zona: p.zona_geografica || 'CABA',
              operario_nombre: p.instalador_nombre || 'Instalador Asignado',
              saldo: p.saldo_pendiente,
              estado_pedido: p.estado_logistico,
            });
          }
        } catch {
          // ignore invalid date
        }
      }
    });

    return list;
  }, [pedidos]);

  // Filter events based on criteria
  const filteredEvents = useMemo(() => {
    return events.filter((ev) => {
      // Type filter
      if (selectedTipoEvento !== 'todos' && ev.tipo !== selectedTipoEvento) {
        return false;
      }
      // Operario filter
      if (selectedOperarioId !== 'todos') {
        const op = operarios.find((o) => o.id === selectedOperarioId);
        if (op && !ev.operario_nombre.toLowerCase().includes(op.nombre.toLowerCase())) {
          return false;
        }
      }
      // Zone filter
      if (selectedZona !== 'todas' && ev.zona !== selectedZona) {
        return false;
      }
      // Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          ev.cliente.toLowerCase().includes(q) ||
          ev.direccion.toLowerCase().includes(q) ||
          ev.pedido.numero_orden.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [events, selectedTipoEvento, selectedOperarioId, selectedZona, searchQuery, operarios]);

  // Month navigation helpers
  const handlePrev = () => {
    const next = new Date(currentDate);
    if (viewMode === 'mes') {
      next.setMonth(next.getMonth() - 1);
    } else if (viewMode === 'semana' || viewMode === 'ruta') {
      next.setDate(next.getDate() - 7);
    } else {
      next.setDate(next.getDate() - 1);
    }
    setCurrentDate(next);
  };

  const handleNext = () => {
    const next = new Date(currentDate);
    if (viewMode === 'mes') {
      next.setMonth(next.getMonth() + 1);
    } else if (viewMode === 'semana' || viewMode === 'ruta') {
      next.setDate(next.getDate() + 7);
    } else {
      next.setDate(next.getDate() + 1);
    }
    setCurrentDate(next);
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  // Google Calendar export link helper
  const generateGoogleCalendarUrl = (ev: CalendarEvent) => {
    const startTime = new Date(ev.fecha);
    const endTime = new Date(startTime.getTime() + 60 * 60 * 1000); // 1 hour duration
    const formatGCalDate = (d: Date) => d.toISOString().replace(/-|:|\.\d\d\d/g, '');

    const details = `Orden: #${ev.pedido.numero_orden}\nCliente: ${ev.cliente}\nTel: ${ev.pedido.cliente?.telefono || 'S/D'}\nTipo: ${ev.tipo.toUpperCase()}\nSaldo a cobrar: $${ev.saldo.toLocaleString('es-AR')}\nDirección: ${ev.direccion}`;
    const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(ev.titulo)}&dates=${formatGCalDate(startTime)}/${formatGCalDate(endTime)}&details=${encodeURIComponent(details)}&location=${encodeURIComponent(ev.direccion)}`;
    return url;
  };

  // Open Route in Google Maps for selected day
  const handleOpenGoogleMapsRoute = () => {
    const todayEvents = filteredEvents.filter(
      (e) => e.fecha.toDateString() === currentDate.toDateString()
    );

    if (todayEvents.length === 0) {
      alert('No hay visitas agendadas para la fecha seleccionada.');
      return;
    }

    const addresses = todayEvents.map((e) => encodeURIComponent(e.direccion));
    const mapsUrl = `https://www.google.com/maps/dir/${addresses.join('/')}`;
    window.open(mapsUrl, '_blank');
  };

  // Quick WhatsApp trigger
  const handleOpenWhatsAppForEvent = (ev: CalendarEvent) => {
    setWhatsappPedido(ev.pedido);
    setWhatsappTemplate(
      ev.tipo === 'relevamiento' ? 'recordatorio_relevamiento' : 'confirmacion_instalacion'
    );
    setWhatsappModalOpen(true);
  };

  // Quick Date edit trigger
  const handleOpenDateModalForEvent = (ev: CalendarEvent) => {
    setDatesPedido(ev.pedido);
    setDatesModalOpen(true);
  };

  // Generate Week Days (Monday to Sunday, safe across month boundaries)
  const weekDays = useMemo(() => {
    const days: Date[] = [];
    const base = new Date(currentDate);
    base.setHours(0, 0, 0, 0);
    const dayOfWeek = base.getDay();
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(base);
    monday.setDate(base.getDate() + diffToMonday);
    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      days.push(d);
    }
    return days;
  }, [currentDate]);

  return (
    <div className="space-y-4">
      {/* Top Header & Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-600 rounded-xl text-white shadow-md">
              <CalendarIcon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <span>Agenda de Campo & Calendario de Instaladores</span>
                <span className="text-xs px-2 py-0.5 bg-indigo-50 text-indigo-700 font-mono font-bold rounded-full border border-indigo-200">
                  {filteredEvents.length} Visitas
                </span>
              </h2>
              <p className="text-xs text-slate-500">
                Sincronización con Google Calendar, optimización de rutas y filtros por técnico
              </p>
            </div>
          </div>

          {/* Navigation Controls */}
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
            <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={handlePrev}
                className="p-1.5 rounded-lg hover:bg-white text-slate-700 transition-colors cursor-pointer"
                title="Anterior"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleToday}
                className="px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-white rounded-lg transition-colors cursor-pointer"
              >
                Hoy
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="p-1.5 rounded-lg hover:bg-white text-slate-700 transition-colors cursor-pointer"
                title="Siguiente"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* View switcher */}
            <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200 text-xs font-bold">
              <button
                type="button"
                onClick={() => setViewMode('semana')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  viewMode === 'semana'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Semana
              </button>
              <button
                type="button"
                onClick={() => setViewMode('ruta')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
                  viewMode === 'ruta'
                    ? 'bg-white text-emerald-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Truck className="w-3.5 h-3.5" />
                <span>Ruta de Campo</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('mes')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  viewMode === 'mes'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Mes
              </button>
            </div>

            {/* Sync with Google Calendar */}
            <button
              type="button"
              onClick={() => {
                filteredEvents.forEach((ev) => {
                  googleWorkspaceService.createCalendarEvent({
                    summary: ev.titulo,
                    description: `Pedido #${ev.pedido_id} - Cliente: ${ev.cliente}. Dirección: ${ev.direccion}`,
                    location: ev.direccion,
                    start: { dateTime: `${ev.fechaIso}T10:00:00Z` },
                    end: { dateTime: `${ev.fechaIso}T12:00:00Z` },
                    tipo: ev.tipo,
                    pedidoId: ev.pedido_id,
                  });
                });
                setGcalSynced(true);
                setTimeout(() => setGcalSynced(false), 3000);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors cursor-pointer"
              title="Sincronizar visitas con Google Calendar"
            >
              <CalendarIcon className="w-3.5 h-3.5" />
              <span>{gcalSynced ? '✓ Sincronizado en Google Calendar' : 'Sincronizar con Google Calendar'}</span>
            </button>

            {/* Open Google Maps Route */}
            <button
              type="button"
              onClick={handleOpenGoogleMapsRoute}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors cursor-pointer"
              title="Abrir hoja de ruta del día en Google Maps"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Ruta Google Maps</span>
            </button>
          </div>
        </div>

        {/* Filters Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-100 text-xs">
          {/* Operario Filter */}
          <div className="flex items-center gap-1.5 bg-slate-50 px-2.5 py-1.5 rounded-xl border border-slate-200">
            <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <select
              value={selectedOperarioId}
              onChange={(e) => setSelectedOperarioId(e.target.value)}
              className="w-full bg-transparent font-medium text-slate-800 focus:outline-hidden"
            >
              <option value="todos">Todos los Técnicos / Instaladores</option>
              {operarios.map((op) => (
                <option key={op.id} value={op.id}>
                  {op.nombre} ({op.rol.toUpperCase()})
                </option>
              ))}
            </select>
          </div>

          {/* Zona Geográfica Filter */}
          <div className="flex items-center gap-1.5 bg-slate-50 px-2.5 py-1.5 rounded-xl border border-slate-200">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <select
              value={selectedZona}
              onChange={(e) => setSelectedZona(e.target.value)}
              className="w-full bg-transparent font-medium text-slate-800 focus:outline-hidden"
            >
              <option value="todas">Todas las Zonas Geográficas</option>
              <option value="CABA">CABA (Palermo, Belgrano, Recoleta, etc.)</option>
              <option value="Zona Norte">Zona Norte (San Isidro, Tigre, V. López)</option>
              <option value="Zona Oeste">Zona Oeste (Morón, Castelar, Ramos)</option>
              <option value="Zona Sur">Zona Sur (Quilmes, Adrogué, Lanús)</option>
              <option value="Country / Barrio Cerrado">Country / Barrio Privado (Nordelta, etc.)</option>
            </select>
          </div>

          {/* Event Type Filter */}
          <div className="flex items-center gap-1.5 bg-slate-50 px-2.5 py-1.5 rounded-xl border border-slate-200">
            <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <select
              value={selectedTipoEvento}
              onChange={(e) => setSelectedTipoEvento(e.target.value as any)}
              className="w-full bg-transparent font-medium text-slate-800 focus:outline-hidden"
            >
              <option value="todos">Todos los Eventos (Relev. + Inst.)</option>
              <option value="relevamiento">📐 Solo Relevamiento y Medidas</option>
              <option value="instalacion">✨ Solo Instalaciones en Obra</option>
            </select>
          </div>

          {/* Search Query */}
          <div className="flex items-center gap-1.5 bg-slate-50 px-2.5 py-1.5 rounded-xl border border-slate-200">
            <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar cliente, orden, calle..."
              className="w-full bg-transparent font-medium text-slate-800 focus:outline-hidden placeholder:text-slate-400 text-xs"
            />
          </div>
        </div>
      </div>

      {/* Main View Area */}
      {viewMode === 'semana' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          {/* Week Header */}
          <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50 text-center text-xs font-bold text-slate-700">
            {weekDays.map((day) => {
              const isToday = day.toDateString() === new Date().toDateString();
              return (
                <div
                  key={day.toISOString()}
                  className={`py-2.5 px-1 border-r last:border-r-0 border-slate-200 ${
                    isToday ? 'bg-indigo-50 text-indigo-900 font-black' : ''
                  }`}
                >
                  <div className="text-[10px] uppercase text-slate-500">
                    {day.toLocaleDateString('es-AR', { weekday: 'short' })}
                  </div>
                  <div className={`text-sm mt-0.5 inline-block px-2 py-0.5 rounded-full ${isToday ? 'bg-indigo-600 text-white font-bold' : ''}`}>
                    {day.getDate()}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Week Columns with Events */}
          <div className="grid grid-cols-1 md:grid-cols-7 min-h-[450px] divide-y md:divide-y-0 md:divide-x divide-slate-200 bg-slate-50/40">
            {weekDays.map((day) => {
              const dayEvents = filteredEvents.filter(
                (e) => e.fecha.toDateString() === day.toDateString()
              );

              return (
                <div key={day.toISOString()} className="p-2 space-y-2 min-h-[120px] bg-white">
                  <div className="md:hidden text-xs font-bold text-slate-500 mb-1">
                    {day.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'short' })}
                  </div>

                  {dayEvents.length === 0 ? (
                    <div className="text-center py-6 text-slate-300 text-[11px] italic">
                      Sin visitas
                    </div>
                  ) : (
                    dayEvents.map((ev) => (
                      <div
                        key={ev.id}
                        className={`p-2.5 rounded-xl border text-xs shadow-2xs transition-all hover:shadow-md ${
                          ev.tipo === 'relevamiento'
                            ? 'bg-indigo-50/80 border-indigo-200 text-indigo-950'
                            : 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
                        }`}
                      >
                        {/* Event Top Badge */}
                        <div className="flex items-center justify-between gap-1 mb-1">
                          <span
                            className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded ${
                              ev.tipo === 'relevamiento'
                                ? 'bg-indigo-600 text-white'
                                : 'bg-emerald-600 text-white'
                            }`}
                          >
                            {ev.tipo === 'relevamiento' ? 'Relevamiento' : 'Instalación'}
                          </span>
                          <span className="font-mono font-bold text-[10px] text-slate-600">
                            {ev.fecha.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })} hs
                          </span>
                        </div>

                        {/* Customer & Order */}
                        <div className="font-bold text-slate-900 truncate" title={ev.cliente}>
                          {ev.cliente}
                        </div>
                        <div className="text-[10px] text-slate-500 truncate flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                          <span>{ev.direccion}</span>
                        </div>
                        <div className="text-[10px] text-slate-500 truncate flex items-center gap-1 mt-0.5">
                          <User className="w-3 h-3 text-slate-400 shrink-0" />
                          <span>{ev.operario_nombre}</span>
                        </div>

                        {/* SLA Delivery Badge */}
                        <div className="mt-1.5">
                          <SlaPromesaBadge pedido={ev.pedido} size="sm" />
                        </div>

                        {/* Quick action buttons */}
                        <div className="mt-2 pt-2 border-t border-slate-200/60 flex items-center justify-between gap-1">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleOpenWhatsAppForEvent(ev)}
                              className="p-1 rounded-md bg-white hover:bg-emerald-100 text-emerald-700 border border-slate-200 transition-colors cursor-pointer"
                              title="Enviar WhatsApp automático al cliente"
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                            </button>

                            <a
                              href={generateGoogleCalendarUrl(ev)}
                              target="_blank"
                              rel="noreferrer"
                              className="p-1 rounded-md bg-white hover:bg-indigo-100 text-indigo-700 border border-slate-200 transition-colors cursor-pointer"
                              title="Exportar a Google Calendar"
                            >
                              <CalendarIcon className="w-3.5 h-3.5" />
                            </a>

                            <button
                              type="button"
                              onClick={() => {
                                pushNotificationService.sendPushAsignacionObra({
                                  pedido: ev.pedido,
                                  operarioNombre: ev.pedido.instalador_nombre || 'Carlos "Carlitos" Méndez',
                                  tipoEvento: 'nueva_asignacion',
                                  notasAdicionales: `Recordatorio de cita en agenda para ${ev.fechaFormatted} ${ev.horaFormatted}`,
                                });
                              }}
                              className="p-1 rounded-md bg-white hover:bg-indigo-100 text-indigo-700 border border-slate-200 transition-colors cursor-pointer"
                              title="Enviar alerta Push FCM al móvil del técnico"
                            >
                              <Smartphone className="w-3.5 h-3.5 text-indigo-600" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleOpenDateModalForEvent(ev)}
                            className="px-2 py-1 rounded-md bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-[10px] font-bold transition-colors cursor-pointer"
                            title="Reprogramar fecha"
                          >
                            Reagendar
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Route Mode: Grouped by Geographic Zone */}
      {viewMode === 'ruta' && (
        <div className="space-y-4">
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-emerald-600 text-white rounded-xl">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-emerald-950">
                  Hoja de Ruta & Agrupación Geográfica de Visitas
                </h3>
                <p className="text-xs text-emerald-800">
                  Visitas organizadas por zona para optimizar combustible, tiempo de traslado y evitar solapamiento de instaladores.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleOpenGoogleMapsRoute}
              className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md transition-all cursor-pointer"
            >
              <Navigation className="w-4 h-4" />
              <span>Optimizar Recorrido en Google Maps</span>
            </button>
          </div>

          {/* Zones Grid */}
          {(['CABA', 'Zona Norte', 'Zona Oeste', 'Zona Sur', 'Country / Barrio Cerrado'] as ZonaGeografica[]).map((zona) => {
            const zoneEvents = filteredEvents.filter((e) => (e.zona || 'CABA') === zona);
            if (zoneEvents.length === 0 && selectedZona !== 'todas') return null;

            return (
              <div
                key={zona}
                className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden"
              >
                {/* Zone Header */}
                <div className="bg-slate-100 px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-indigo-600" />
                    <span className="font-bold text-xs text-slate-900">{zona}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 bg-white text-slate-700 rounded-full border border-slate-200">
                      {zoneEvents.length} visita(s)
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-500 font-medium">
                    {zoneEvents.filter((e) => e.tipo === 'instalacion').length} Instalaciones • {zoneEvents.filter((e) => e.tipo === 'relevamiento').length} Relevamientos
                  </span>
                </div>

                {/* Zone Events List */}
                <div className="p-4 divide-y divide-slate-100">
                  {zoneEvents.length === 0 ? (
                    <div className="text-center py-4 text-slate-400 text-xs italic">
                      No hay visitas pendientes agendadas en {zona}
                    </div>
                  ) : (
                    zoneEvents.map((ev, idx) => (
                      <div
                        key={ev.id}
                        className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
                      >
                        <div className="flex items-start gap-3">
                          <span className="h-6 w-6 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                            {idx + 1}
                          </span>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-xs text-slate-900">{ev.cliente}</span>
                              <span
                                className={`text-[9px] font-bold uppercase px-1.5 py-0.2 rounded ${
                                  ev.tipo === 'relevamiento'
                                    ? 'bg-indigo-100 text-indigo-800'
                                    : 'bg-emerald-100 text-emerald-800'
                                }`}
                              >
                                {ev.tipo}
                              </span>
                              <span className="text-[10px] font-mono text-slate-500">
                                #{ev.pedido.numero_orden}
                              </span>
                            </div>
                            <div className="text-xs text-slate-600 mt-0.5 flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-slate-400" />
                              <span>{ev.direccion}</span>
                            </div>
                            <div className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-3">
                              <span>📅 {ev.fecha.toLocaleDateString('es-AR')} a las {ev.fecha.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })} hs</span>
                              <span>👤 Técnico: {ev.operario_nombre}</span>
                              {ev.saldo > 0 && <span className="font-bold text-indigo-900">💵 Saldo: ${ev.saldo.toLocaleString('es-AR')}</span>}
                            </div>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                          <button
                            type="button"
                            onClick={() => handleOpenWhatsAppForEvent(ev)}
                            className="flex items-center gap-1 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-lg text-xs font-bold border border-emerald-200 transition-colors cursor-pointer"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            <span>WhatsApp</span>
                          </button>

                          <a
                            href={generateGoogleCalendarUrl(ev)}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-1 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 rounded-lg text-xs font-bold border border-indigo-200 transition-colors cursor-pointer"
                          >
                            <CalendarIcon className="w-3.5 h-3.5" />
                            <span>Google Cal</span>
                          </a>

                          <button
                            type="button"
                            onClick={() => handleOpenDateModalForEvent(ev)}
                            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                          >
                            Reagendar
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Month View Simple Grid */}
      {viewMode === 'mes' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">
              Vista Mensual: {currentDate.toLocaleDateString('es-AR', { month: 'long', year: 'numeric' }).toUpperCase()}
            </h3>
            <span className="text-xs text-slate-500">
              {filteredEvents.length} visitas programadas en total
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredEvents.map((ev) => (
              <div
                key={ev.id}
                className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-2 hover:bg-slate-100 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded ${
                      ev.tipo === 'relevamiento' ? 'bg-indigo-600 text-white' : 'bg-emerald-600 text-white'
                    }`}
                  >
                    {ev.tipo}
                  </span>
                  <span className="font-mono font-bold text-slate-600 text-[11px]">
                    {ev.fecha.toLocaleDateString('es-AR')} • {ev.fecha.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })} hs
                  </span>
                </div>

                <div>
                  <div className="font-bold text-slate-900">{ev.cliente}</div>
                  <div className="text-slate-500 text-[11px] truncate">{ev.direccion} ({ev.zona})</div>
                  <div className="text-slate-500 text-[11px] mt-0.5">Técnico: {ev.operario_nombre}</div>
                </div>

                <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => handleOpenWhatsAppForEvent(ev)}
                    className="text-[11px] font-bold text-emerald-700 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <MessageSquare className="w-3 h-3" /> WhatsApp
                  </button>
                  <a
                    href={generateGoogleCalendarUrl(ev)}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] font-bold text-indigo-700 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <CalendarIcon className="w-3 h-3" /> Google Cal
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* WhatsApp Quick Modal */}
      <WhatsAppQuickModal
        isOpen={whatsappModalOpen}
        onClose={() => setWhatsappModalOpen(false)}
        pedido={whatsappPedido}
        initialTemplate={whatsappTemplate}
      />

      {/* Dates & Zone Editor Modal */}
      <OrderDatesModal
        isOpen={datesModalOpen}
        onClose={() => setDatesModalOpen(false)}
        pedido={datesPedido}
        operarios={operarios}
      />
    </div>
  );
};
