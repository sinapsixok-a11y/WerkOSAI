/**
 * @license
 * WerkOS - Pipeline de Clientes & Trazabilidad del Proceso Comercial y Operativo
 * Visual Customer Journey & Stage Pipeline con Código de Colores y Semáforo de Alertas
 */

import React, { useState, useMemo } from 'react';
import {
  GitMerge,
  Search,
  Filter,
  AlertTriangle,
  CheckCircle2,
  Clock,
  MapPin,
  User,
  Phone,
  MessageSquare,
  DollarSign,
  ChevronRight,
  ChevronLeft,
  Calendar,
  Layers,
  ArrowRight,
  Plus,
  X,
  Volume2,
  TrendingUp,
  SlidersHorizontal,
  ExternalLink,
  Sparkles,
  ShieldAlert,
  Send,
  Building,
  Check,
  AlertCircle,
  HelpCircle,
  Eye,
} from 'lucide-react';
import {
  Pedido,
  EstadoLogisticoPedido,
  Contacto,
  PedidoItem,
  Operario,
  IncidenciaAudio,
  NivelAlertaCliente,
  AlertaClienteDetalle,
} from '../../types/werkos';
import { werkosStore } from '../../services/store';
import { PartialPaymentModal } from '../caja/PartialPaymentModal';
import { OrderDatesModal } from './OrderDatesModal';

interface PipelineClientesProps {
  onSelectPedidoForCampo?: (pedidoId: string) => void;
  onRegisterPayment?: (pedidoId: string) => void;
}

// DEFINICIÓN DE LAS 8 ETAPAS DEL PIPELINE DE CLIENTES
interface PipelineStageConfig {
  id: EstadoLogisticoPedido;
  number: number;
  nombre: string;
  shortLabel: string;
  description: string;
  themeColor: string;
  headerBg: string;
  headerText: string;
  badgeBg: string;
  badgeText: string;
  borderColor: string;
  accentBar: string;
}

const PIPELINE_STAGES: PipelineStageConfig[] = [
  {
    id: 'contacto_inicial',
    number: 1,
    nombre: 'Contacto / Prospecto',
    shortLabel: '1. Contacto',
    description: 'Nuevo prospecto ingresado. Asesoramiento y vanos tentativos.',
    themeColor: 'slate',
    headerBg: 'bg-slate-100',
    headerText: 'text-slate-800',
    badgeBg: 'bg-slate-200',
    badgeText: 'text-slate-700',
    borderColor: 'border-slate-300',
    accentBar: 'bg-slate-500',
  },
  {
    id: 'relevamiento_pendiente',
    number: 2,
    nombre: 'Medición & Relevamiento',
    shortLabel: '2. Medición',
    description: 'Visita técnica programada. Medición milimétrica con distanciómetro láser.',
    themeColor: 'sky',
    headerBg: 'bg-sky-50',
    headerText: 'text-sky-900',
    badgeBg: 'bg-sky-100',
    badgeText: 'text-sky-800',
    borderColor: 'border-sky-300',
    accentBar: 'bg-sky-500',
  },
  {
    id: 'presupuesto_emitido',
    number: 3,
    nombre: 'Presupuesto Emitido',
    shortLabel: '3. Presupuesto',
    description: 'Cotización formal enviada al cliente/arquitecto. En seguimiento.',
    themeColor: 'indigo',
    headerBg: 'bg-indigo-50',
    headerText: 'text-indigo-900',
    badgeBg: 'bg-indigo-100',
    badgeText: 'text-indigo-800',
    borderColor: 'border-indigo-300',
    accentBar: 'bg-indigo-600',
  },
  {
    id: 'sena_confirmada',
    number: 4,
    nombre: 'Seña Cobrada (50%)',
    shortLabel: '4. Seña 50%',
    description: 'Anticipo cobrado en caja. Pedido liberado para compras y taller.',
    themeColor: 'amber',
    headerBg: 'bg-amber-50',
    headerText: 'text-amber-900',
    badgeBg: 'bg-amber-100',
    badgeText: 'text-amber-800',
    borderColor: 'border-amber-300',
    accentBar: 'bg-amber-500',
  },
  {
    id: 'en_produccion',
    number: 5,
    nombre: 'Confección & Taller',
    shortLabel: '5. En Taller',
    description: 'Corte de paños, armado de tubos, termosellado y confección artesanal.',
    themeColor: 'blue',
    headerBg: 'bg-blue-50',
    headerText: 'text-blue-900',
    badgeBg: 'bg-blue-100',
    badgeText: 'text-blue-800',
    borderColor: 'border-blue-300',
    accentBar: 'bg-blue-600',
  },
  {
    id: 'listo_deposito',
    number: 6,
    nombre: 'Listo en Depósito (QA)',
    shortLabel: '6. Listo QA',
    description: 'Control de calidad aprobado y empaque rotulado por ambiente.',
    themeColor: 'teal',
    headerBg: 'bg-teal-50',
    headerText: 'text-teal-900',
    badgeBg: 'bg-teal-100',
    badgeText: 'text-teal-800',
    borderColor: 'border-teal-300',
    accentBar: 'bg-teal-600',
  },
  {
    id: 'instalado_parcial',
    number: 7,
    nombre: 'En Instalación / Obra',
    shortLabel: '7. Instalando',
    description: 'Instaladores trabajando en domicilio o colocación en proceso.',
    themeColor: 'orange',
    headerBg: 'bg-orange-50',
    headerText: 'text-orange-900',
    badgeBg: 'bg-orange-100',
    badgeText: 'text-orange-800',
    borderColor: 'border-orange-300',
    accentBar: 'bg-orange-500',
  },
  {
    id: 'pendiente_saldo',
    number: 8,
    nombre: 'Pendientes de Pago / Deudores',
    shortLabel: '8. Pend. Cobro / Deudores',
    description: 'Instalación finalizada en obra. Saldo restante impago pendiente de liquidación.',
    themeColor: 'rose',
    headerBg: 'bg-rose-50',
    headerText: 'text-rose-900',
    badgeBg: 'bg-rose-100',
    badgeText: 'text-rose-800',
    borderColor: 'border-rose-300',
    accentBar: 'bg-rose-600',
  },
  {
    id: 'finalizado',
    number: 9,
    nombre: 'Entregado & Saldado',
    shortLabel: '9. Saldado',
    description: 'Conformidad técnica firmada y 100% cobrado. Postventa activa.',
    themeColor: 'emerald',
    headerBg: 'bg-emerald-50',
    headerText: 'text-emerald-900',
    badgeBg: 'bg-emerald-100',
    badgeText: 'text-emerald-800',
    borderColor: 'border-emerald-300',
    accentBar: 'bg-emerald-600',
  },
];

export const PipelineClientes: React.FC<PipelineClientesProps> = ({
  onSelectPedidoForCampo,
  onRegisterPayment,
}) => {
  const store = werkosStore.getState();
  const { pedidos, items, contactos, incidencias, transacciones, activeOperario } = store;

  // Filters state
  const [quickFilter, setQuickFilter] = useState<'todos' | 'pendiente_pago' | 'pendiente_entrega' | 'alertas'>('todos');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTipoContacto, setFilterTipoContacto] = useState<string>('todos');
  const [filterAlerta, setFilterAlerta] = useState<string>('todas');
  const [viewMode, setViewMode] = useState<'kanban' | 'funnel'>('kanban');

  // Selected Order for 360 Drawer
  const [selectedPedidoId, setSelectedPedidoId] = useState<string | null>(null);

  // Partial Payment Modal State
  const [partialPaymentPedido, setPartialPaymentPedido] = useState<Pedido | null>(null);

  // Order Dates / Schedule Modal State
  const [datesModalPedido, setDatesModalPedido] = useState<Pedido | null>(null);

  // Helper for formatted date and time
  const formatDateTime = (isoString?: string) => {
    if (!isoString) return null;
    try {
      const d = new Date(isoString);
      if (isNaN(d.getTime())) return null;
      const dateStr = d.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' });
      const timeStr = d.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
      return `${dateStr} ${timeStr} hs`;
    } catch {
      return null;
    }
  };

  // New Lead Modal state
  const [isNewLeadOpen, setIsNewLeadOpen] = useState(false);
  const [newLeadName, setNewLeadName] = useState('');
  const [newLeadPhone, setNewLeadPhone] = useState('');
  const [newLeadEmail, setNewLeadEmail] = useState('');
  const [newLeadAddress, setNewLeadAddress] = useState('');
  const [newLeadCity, setNewLeadCity] = useState('Palermo, CABA');
  const [newLeadType, setNewLeadType] = useState<'cliente_final' | 'arquitecto' | 'decorador'>('cliente_final');
  const [newLeadStage, setNewLeadStage] = useState<EstadoLogisticoPedido>('contacto_inicial');
  const [newLeadAmount, setNewLeadAmount] = useState('850000');
  const [newLeadNotes, setNewLeadNotes] = useState('');

  // Quick WhatsApp modal state
  const [whatsAppModalData, setWhatsAppModalData] = useState<{
    pedido: Pedido;
    templateIndex: number;
    customText: string;
  } | null>(null);

  // Status Change Confirmation Modal
  const [statusChangeTarget, setStatusChangeTarget] = useState<{
    pedido: Pedido;
    newStatus: EstadoLogisticoPedido;
  } | null>(null);
  const [auditNote, setAuditNote] = useState('');

  // Helper: Compute dynamic alerts for a client order
  const computeClientAlert = (pedido: Pedido): AlertaClienteDetalle => {
    // 1. Critical: Obra demorada explicitly
    if (pedido.estado_logistico === 'obra_demorada') {
      return {
        tipo: 'retraso_fecha',
        nivel: 'critico',
        mensaje: 'Obra demorada reportada por taller o fábrica.',
      };
    }

    // 2. Critical: Open Voice Incident in obra
    const openInc = incidencias.find((i) => i.pedido_id === pedido.id && i.estado !== 'resuelto');
    if (openInc) {
      return {
        tipo: 'incidencia_audio',
        nivel: 'critico',
        mensaje: `Incidencia técnica: "${openInc.motivo}" (${openInc.duracion_segundos}s audio).`,
      };
    }

    // 3. Critical: Past workshop or install date and not finished
    const now = new Date();
    if (pedido.estado_logistico !== 'finalizado') {
      if (pedido.fecha_prometida_taller && new Date(pedido.fecha_prometida_taller) < now) {
        return {
          tipo: 'retraso_fecha',
          nivel: 'critico',
          mensaje: 'Fecha prometida de taller vencida sin terminar.',
        };
      }
      if (pedido.fecha_instalacion_pactada && new Date(pedido.fecha_instalacion_pactada) < now) {
        return {
          tipo: 'retraso_fecha',
          nivel: 'critico',
          mensaje: 'Fecha de instalación pactada vencida.',
        };
      }
    }

    // 4. Caution: Ready in warehouse but high debt > 50%
    if (pedido.estado_logistico === 'listo_deposito' && pedido.saldo_pendiente > pedido.total * 0.4) {
      return {
        tipo: 'saldo_impago',
        nivel: 'precaucion',
        mensaje: `Listo en depósito pero adeuda $${pedido.saldo_pendiente.toLocaleString('es-AR')} antes de instalar.`,
      };
    }

    // 5. Caution/Alert: Installed with pending balance (Deudores)
    if (pedido.estado_logistico === 'pendiente_saldo' && pedido.saldo_pendiente > 0) {
      return {
        tipo: 'saldo_impago',
        nivel: 'precaucion',
        mensaje: `Instalado con deuda de $${pedido.saldo_pendiente.toLocaleString('es-AR')} pendiente de liquidar.`,
      };
    }

    // 6. Caution: In budget stage for more than 48 hours without deposit
    if (pedido.estado_logistico === 'presupuesto_emitido') {
      const created = new Date(pedido?.creado_at || Date.now()).getTime();
      const diffHours = (now.getTime() - created) / (1000 * 60 * 60);
      if (diffHours > 36) {
        return {
          tipo: 'estancado',
          nivel: 'precaucion',
          mensaje: 'Presupuesto emitido hace más de 36 hs sin seña acreditada.',
        };
      }
    }

    // 7. Good / Healthy
    return {
      tipo: 'sin_alerta',
      nivel: 'optimo',
      mensaje: 'Proceso en tiempo y forma.',
    };
  };

  // Quick counts summary
  const quickCounts = useMemo(() => {
    const total = pedidos.length;
    const pendientesPago = pedidos.filter((p) => p.saldo_pendiente > 0).length;
    const totalDeuda = pedidos.reduce((acc, p) => acc + p.saldo_pendiente, 0);
    const pendientesEntrega = pedidos.filter((p) => p.estado_logistico !== 'finalizado').length;
    const conAlertas = pedidos.filter((p) => computeClientAlert(p).nivel !== 'optimo').length;
    return { total, pendientesPago, totalDeuda, pendientesEntrega, conAlertas };
  }, [pedidos, incidencias]);

  // Filtered orders
  const filteredPedidos = useMemo(() => {
    return pedidos.filter((pedido) => {
      // Quick filter buttons
      if (quickFilter === 'pendiente_pago' && pedido.saldo_pendiente <= 0) {
        return false;
      }
      if (quickFilter === 'pendiente_entrega' && pedido.estado_logistico === 'finalizado') {
        return false;
      }
      if (quickFilter === 'alertas') {
        const alert = computeClientAlert(pedido);
        if (alert.nivel === 'optimo') return false;
      }

      // Search term
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase();
        const clientName = (pedido.cliente?.nombre || '').toLowerCase();
        const orderNum = pedido.numero_orden.toLowerCase();
        const address = (pedido.direccion_obra || '').toLowerCase();
        const phone = (pedido.cliente?.telefono || '').toLowerCase();
        if (
          !clientName.includes(query) &&
          !orderNum.includes(query) &&
          !address.includes(query) &&
          !phone.includes(query)
        ) {
          return false;
        }
      }

      // Contact Type
      if (filterTipoContacto !== 'todos') {
        const contactType = pedido.cliente?.tipo_contacto || 'cliente_final';
        if (contactType !== filterTipoContacto) return false;
      }

      // Alert Level
      if (filterAlerta !== 'todas') {
        const alert = computeClientAlert(pedido);
        if (alert.nivel !== filterAlerta) return false;
      }

      return true;
    });
  }, [pedidos, quickFilter, searchTerm, filterTipoContacto, filterAlerta, incidencias]);

  // Orders mapped to stages
  const ordersByStage = useMemo(() => {
    const map: Record<EstadoLogisticoPedido, Pedido[]> = {
      contacto_inicial: [],
      relevamiento_pendiente: [],
      presupuesto_emitido: [],
      sena_confirmada: [],
      en_produccion: [],
      listo_deposito: [],
      obra_demorada: [],
      instalado_parcial: [],
      pendiente_saldo: [],
      finalizado: [],
    };

    filteredPedidos.forEach((pedido) => {
      // If order is obra_demorada, map it visually to en_produccion or listo_deposito with critical badge
      if (pedido.estado_logistico === 'obra_demorada') {
        map.en_produccion.push(pedido);
      } else if (map[pedido.estado_logistico]) {
        map[pedido.estado_logistico].push(pedido);
      } else {
        map.contacto_inicial.push(pedido);
      }
    });

    return map;
  }, [filteredPedidos]);

  // Overall Pipeline Metrics
  const pipelineMetrics = useMemo(() => {
    const totalOrders = filteredPedidos.length;
    const totalPipelineValue = filteredPedidos.reduce((acc, p) => acc + p.total, 0);
    const totalPendingDebt = filteredPedidos.reduce((acc, p) => acc + p.saldo_pendiente, 0);
    const totalCollected = totalPipelineValue - totalPendingDebt;
    
    let criticalCount = 0;
    let cautionCount = 0;
    let optimalCount = 0;

    filteredPedidos.forEach((p) => {
      const alert = computeClientAlert(p);
      if (alert.nivel === 'critico') criticalCount++;
      else if (alert.nivel === 'precaucion') cautionCount++;
      else optimalCount++;
    });

    return {
      totalOrders,
      totalPipelineValue,
      totalPendingDebt,
      totalCollected,
      criticalCount,
      cautionCount,
      optimalCount,
    };
  }, [filteredPedidos, incidencias]);

  // Active selected order object
  const selectedPedido = useMemo(() => {
    if (!selectedPedidoId) return null;
    return pedidos.find((p) => p.id === selectedPedidoId) || null;
  }, [selectedPedidoId, pedidos]);

  // Items for selected order
  const selectedOrderItems = useMemo(() => {
    if (!selectedPedidoId) return [];
    return items.filter((i) => i.pedido_id === selectedPedidoId);
  }, [selectedPedidoId, items]);

  // Stage transition handler - direct and instant movement
  const handleMoveStage = (pedido: Pedido, direction: 'next' | 'prev', e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const currentIndex = PIPELINE_STAGES.findIndex((s) => s.id === pedido.estado_logistico);
    if (currentIndex === -1) {
      if (pedido.estado_logistico === 'obra_demorada') {
        const targetIndex = direction === 'next' ? 5 : 3;
        const targetStage = PIPELINE_STAGES[targetIndex];
        werkosStore.updatePedidoEstado(
          pedido.id,
          targetStage.id,
          `Reactivación de obra demorada hacia ${targetStage.nombre}`
        );
        return;
      }
      return;
    }

    const nextIndex = direction === 'next' ? currentIndex + 1 : currentIndex - 1;
    if (nextIndex >= 0 && nextIndex < PIPELINE_STAGES.length) {
      const targetStage = PIPELINE_STAGES[nextIndex];
      werkosStore.updatePedidoEstado(
        pedido.id,
        targetStage.id,
        direction === 'next'
          ? `Avanzado a la etapa: ${targetStage.nombre}`
          : `Retrocedido a la etapa: ${targetStage.nombre}`
      );
    }
  };

  const confirmStatusChange = () => {
    if (!statusChangeTarget) return;
    werkosStore.updatePedidoEstado(
      statusChangeTarget.pedido.id,
      statusChangeTarget.newStatus,
      auditNote || `Movimiento en pipeline a ${statusChangeTarget.newStatus}`
    );
    setStatusChangeTarget(null);
    setAuditNote('');
  };

  // WhatsApp Message Generator
  const generateWhatsAppMessage = (pedido: Pedido, templateIdx: number): string => {
    const clientName = pedido.cliente?.nombre || 'Estimado/a';
    const orderNum = pedido.numero_orden;
    const stage = pedido.estado_logistico;

    if (templateIdx === 0) {
      // Medición
      return `¡Hola ${clientName}! Te saludamos de *La Casa de las Cortinas*. Queremos coordinar la visita técnica de nuestro instalador para la toma de medidas de tus cortinas (${orderNum}). ¿Te queda cómodo este día en la dirección *${pedido.direccion_obra}*? Quedamos a tu disposición.`;
    } else if (templateIdx === 1) {
      // Presupuesto
      return `¡Hola ${clientName}! Te enviamos el presupuesto formal de cortinería para tu obra (${orderNum}) por un total de *$${pedido.total.toLocaleString('es-AR')}*. Podés reservar la fecha de producción abonando la seña del 50% ($${(pedido.total / 2).toLocaleString('es-AR')}). ¡Cualquier duda estamos para asesorarte!`;
    } else if (templateIdx === 2) {
      // Taller
      return `¡Hola ${clientName}! Te avisamos que la seña fue acreditada con éxito y tu pedido ${orderNum} ya ingresó a nuestra área de confección y armado de mecanismos. Fecha estimada de taller: ${pedido.fecha_prometida_taller ? new Date(pedido.fecha_prometida_taller).toLocaleDateString('es-AR') : 'próxima semana'}. ¡Muchas gracias!`;
    } else if (templateIdx === 3) {
      // Listo Depósito / Coordinación Colocación
      return `¡Buenas noticias ${clientName}! Tus cortinas del pedido ${orderNum} ya pasaron el control de calidad y están listas en depósito central. Saldo pendiente a contraentrega: *$${pedido.saldo_pendiente.toLocaleString('es-AR')}*. ¿Podemos coordinar la instalación para el ${pedido.fecha_instalacion_pactada ? new Date(pedido.fecha_instalacion_pactada).toLocaleDateString('es-AR') : 'día convenido'}?`;
    } else if (templateIdx === 4) {
      // Pendiente de Saldo / Deudores
      return `¡Hola ${clientName}! Te contactamos de *La Casa de las Cortinas*. Tus cortinas del pedido ${orderNum} ya quedaron colocadas en obra. Te recordamos que queda un saldo pendiente de *$${pedido.saldo_pendiente.toLocaleString('es-AR')}*. Podés transferir al alias *CORTINAS.WERKOS.BA* y adjuntarnos el comprobante por acá. ¡Muchas gracias!`;
    } else {
      // Finalizado / Postventa
      return `¡Hola ${clientName}! Gracias por confiar en *La Casa de las Cortinas* para tu hogar. La instalación del pedido ${orderNum} ha quedado finalizada y 100% saldada. Si te gustó el resultado, te agradeceríamos una recomendación. ¡Que disfrutes tus nuevos ambientes!`;
    }
  };

  const openWhatsAppModal = (pedido: Pedido) => {
    let defaultTemplate = 0;
    if (pedido.estado_logistico === 'contacto_inicial' || pedido.estado_logistico === 'relevamiento_pendiente') {
      defaultTemplate = 0;
    } else if (pedido.estado_logistico === 'presupuesto_emitido') {
      defaultTemplate = 1;
    } else if (pedido.estado_logistico === 'sena_confirmada' || pedido.estado_logistico === 'en_produccion') {
      defaultTemplate = 2;
    } else if (pedido.estado_logistico === 'listo_deposito' || pedido.estado_logistico === 'instalado_parcial') {
      defaultTemplate = 3;
    } else if (pedido.estado_logistico === 'pendiente_saldo') {
      defaultTemplate = 4;
    } else {
      defaultTemplate = 5;
    }

    const msg = generateWhatsAppMessage(pedido, defaultTemplate);
    setWhatsAppModalData({
      pedido,
      templateIndex: defaultTemplate,
      customText: msg,
    });
  };

  const handleSendWhatsApp = () => {
    if (!whatsAppModalData) return;
    const phone = whatsAppModalData.pedido.cliente?.telefono?.replace(/[^0-9]/g, '') || '';
    const encoded = encodeURIComponent(whatsAppModalData.customText);
    const url = `https://wa.me/${phone}?text=${encoded}`;
    window.open(url, '_blank');
    setWhatsAppModalData(null);
  };

  // Handle Quick Create Lead
  const handleCreateNewLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLeadName.trim() || !newLeadAddress.trim()) return;

    // Create Contact
    const newContact = werkosStore.addContacto({
      nombre: newLeadName.trim(),
      telefono: newLeadPhone.trim() || '+54 9 11 0000-0000',
      email: newLeadEmail.trim() || `${newLeadName.toLowerCase().replace(/\s+/g, '.')}@gmail.com`,
      direccion: `${newLeadAddress.trim()}, ${newLeadCity}`,
      tipo_contacto: newLeadType,
      comision_base_porcentaje: newLeadType === 'arquitecto' ? 10 : newLeadType === 'decorador' ? 8 : 0,
      notas: newLeadNotes.trim() || 'Nuevo lead ingresado al pipeline comercial.',
    });

    const parsedAmount = parseInt(newLeadAmount, 10) || 500000;
    const subtotalMat = Math.round(parsedAmount * 0.85);
    const subtotalInst = parsedAmount - subtotalMat;

    // Create Order with 1 generic item
    const createdPedido = werkosStore.createPedidoWithItems(
      {
        cliente_id: newContact.id,
        profesional_id: newLeadType !== 'cliente_final' ? newContact.id : null,
        comision_especifica_porcentaje: newContact.comision_base_porcentaje,
        direccion_obra: newLeadAddress.trim(),
        localidad_obra: newLeadCity,
        fecha_relevamiento: new Date(Date.now() + 86400000 * 2).toISOString(),
        notas_obra: newLeadNotes.trim() || 'Primer contacto registrado en el pipeline.',
        subtotal_instalacion: subtotalInst,
      },
      [
        {
          ambiente: 'Ambiente Principal (A definir)',
          tipo_producto: 'roller',
          detalle_tecnico: {
            ancho_mm: 2200,
            alto_mm: 2000,
            tipo_abertura: 'standard',
            tela_sku: 'Sunscreen 5% White/Linen',
            color_tela: 'Blanco Lino',
            mermas_porcentaje: 10,
          },
          subtotal_item: subtotalMat,
        },
      ]
    );

    // If initial stage is not relevamiento_pendiente, update it
    if (newLeadStage !== 'relevamiento_pendiente') {
      werkosStore.updatePedidoEstado(createdPedido.id, newLeadStage, 'Etapa asignada en alta de lead');
    }

    setIsNewLeadOpen(false);
    setNewLeadName('');
    setNewLeadPhone('');
    setNewLeadEmail('');
    setNewLeadAddress('');
    setNewLeadNotes('');
  };

  return (
    <div className="space-y-4">
      {/* 1. TOP HEADER WITH STATS & ACTION */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-600 text-white shadow-xs">
              <GitMerge className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                  Pipeline de Clientes & Seguimiento del Proceso
                </h2>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-800">
                  9 Etapas Clave (con Deudores/Cobranza)
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Trazabilidad integral del ciclo de vida del cliente: desde el primer contacto, medición láser y taller hasta la entrega final y cobranza.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* View switcher */}
            <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs font-medium">
              <button
                type="button"
                onClick={() => setViewMode('kanban')}
                className={`px-3 py-1.5 rounded-md transition-all cursor-pointer ${
                  viewMode === 'kanban'
                    ? 'bg-white text-slate-900 font-bold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Tablero Kanban
              </button>
              <button
                type="button"
                onClick={() => setViewMode('funnel')}
                className={`px-3 py-1.5 rounded-md transition-all cursor-pointer ${
                  viewMode === 'funnel'
                    ? 'bg-white text-slate-900 font-bold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Funnel de Conversión
              </button>
            </div>

            <button
              type="button"
              onClick={() => setIsNewLeadOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Nuevo Prospecto</span>
            </button>
          </div>
        </div>

        {/* 2. PIPELINE KEY STATS STRIP */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3 mt-4 pt-4 border-t border-slate-100">
          <div className="bg-slate-50 rounded-lg p-2.5 border border-slate-200/60">
            <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider block">
              Clientes en Proceso
            </span>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-xl font-bold text-slate-900">{pipelineMetrics.totalOrders}</span>
              <span className="text-xs text-slate-400">obras</span>
            </div>
          </div>

          <div className="bg-slate-50 rounded-lg p-2.5 border border-slate-200/60">
            <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider block">
              Total en Pipeline
            </span>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-xl font-bold text-indigo-700">
                ${(pipelineMetrics.totalPipelineValue / 1000000).toFixed(2)}M
              </span>
              <span className="text-[11px] text-slate-500">ARS</span>
            </div>
          </div>

          <div className="bg-slate-50 rounded-lg p-2.5 border border-slate-200/60">
            <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider block">
              Saldo Pendiente de Cobro
            </span>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-xl font-bold text-amber-700">
                ${(pipelineMetrics.totalPendingDebt / 1000000).toFixed(2)}M
              </span>
              <span className="text-[11px] text-slate-500">por cobrar</span>
            </div>
          </div>

          <div className="bg-slate-50 rounded-lg p-2.5 border border-slate-200/60">
            <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider block">
              Semáforo de Alertas
            </span>
            <div className="flex items-center gap-2 mt-1">
              <span
                className="inline-flex items-center gap-1 text-xs font-bold text-rose-700 bg-rose-100 px-1.5 py-0.5 rounded-sm"
                title="Casos críticos o demorados"
              >
                🔴 {pipelineMetrics.criticalCount}
              </span>
              <span
                className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded-sm"
                title="Casos que requieren atención o seña"
              >
                🟠 {pipelineMetrics.cautionCount}
              </span>
              <span
                className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded-sm"
                title="Casos en tiempo y forma"
              >
                🟢 {pipelineMetrics.optimalCount}
              </span>
            </div>
          </div>

          <div className="hidden lg:block bg-slate-50 rounded-lg p-2.5 border border-slate-200/60">
            <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider block">
              Tiempo Ciclo Promedio
            </span>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-xl font-bold text-slate-900">8.5</span>
              <span className="text-xs text-slate-500">días (Lead Time)</span>
            </div>
          </div>
        </div>

        {/* 3. FILTERS & SEARCH BAR */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mt-4 pt-3 border-t border-slate-100">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filtrar por cliente, orden, dirección o teléfono..."
              className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:border-indigo-500 focus:outline-hidden"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
            {/* Filter by Contact Type */}
            <div className="flex items-center gap-1">
              <span className="text-[11px] text-slate-400 font-medium">Tipo:</span>
              <select
                value={filterTipoContacto}
                onChange={(e) => setFilterTipoContacto(e.target.value)}
                className="bg-white border border-slate-200 text-slate-700 text-xs rounded-lg px-2 py-1.5 focus:border-indigo-500 focus:outline-hidden"
              >
                <option value="todos">Todos los Clientes</option>
                <option value="cliente_final">Cliente Particular</option>
                <option value="arquitecto">Arquitecto (10% com.)</option>
                <option value="decorador">Decorador (8% com.)</option>
              </select>
            </div>

            {/* Filter by Alert */}
            <div className="flex items-center gap-1">
              <span className="text-[11px] text-slate-400 font-medium">Semáforo:</span>
              <select
                value={filterAlerta}
                onChange={(e) => setFilterAlerta(e.target.value)}
                className="bg-white border border-slate-200 text-slate-700 text-xs rounded-lg px-2 py-1.5 focus:border-indigo-500 focus:outline-hidden"
              >
                <option value="todas">Todas las Alertas</option>
                <option value="critico">🔴 Solo Críticas / Demoras</option>
                <option value="precaucion">🟠 Solo Atención / Saldo</option>
                <option value="optimo">🟢 Solo Al Día</option>
              </select>
            </div>
          </div>
        </div>

        {/* 3.1 QUICK ACTION FILTER CHIPS: Pendiente de Pago, Pendiente de Entrega, Alertas */}
        <div className="flex items-center gap-2 mt-3 pt-2.5 border-t border-slate-100 overflow-x-auto pb-1 scrollbar-none">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider shrink-0 mr-1">
            Vistas Rápidas:
          </span>

          <button
            type="button"
            onClick={() => setQuickFilter('todos')}
            className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              quickFilter === 'todos'
                ? 'bg-slate-800 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Todos ({quickCounts.total})
          </button>

          <button
            type="button"
            onClick={() => setQuickFilter('pendiente_pago')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border ${
              quickFilter === 'pendiente_pago'
                ? 'bg-amber-600 border-amber-600 text-white shadow-xs'
                : 'bg-amber-50 border-amber-200 text-amber-900 hover:bg-amber-100'
            }`}
            title="Mostrar solo clientes con saldo pendiente de pago o seña"
          >
            <DollarSign className="w-3.5 h-3.5" />
            <span>Pendiente de Pago ({quickCounts.pendientesPago})</span>
            <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${quickFilter === 'pendiente_pago' ? 'bg-amber-700 text-amber-100' : 'bg-amber-200/80 text-amber-900'}`}>
              ${(quickCounts.totalDeuda / 1000000).toFixed(2)}M
            </span>
          </button>

          <button
            type="button"
            onClick={() => setQuickFilter('pendiente_entrega')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border ${
              quickFilter === 'pendiente_entrega'
                ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs'
                : 'bg-indigo-50 border-indigo-200 text-indigo-900 hover:bg-indigo-100'
            }`}
            title="Mostrar solo trabajos en curso (en medición, taller, depósito o instalación)"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Pendientes de Entrega ({quickCounts.pendientesEntrega})</span>
          </button>

          <button
            type="button"
            onClick={() => setQuickFilter('alertas')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border ${
              quickFilter === 'alertas'
                ? 'bg-rose-600 border-rose-600 text-white shadow-xs'
                : 'bg-rose-50 border-rose-200 text-rose-900 hover:bg-rose-100'
            }`}
            title="Mostrar pedidos con incidencias o fechas comprometidas"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Con Alertas ({quickCounts.conAlertas})</span>
          </button>
        </div>
      </div>

      {/* 4. MAIN VIEW: KANBAN BOARD OR FUNNEL */}
      {viewMode === 'kanban' ? (
        <div className="overflow-x-auto pb-4">
          <div className="inline-flex gap-3.5 min-w-full items-start">
            {PIPELINE_STAGES.map((stage) => {
              const stageOrders = ordersByStage[stage.id] || [];
              const stageTotal = stageOrders.reduce((acc, p) => acc + p.total, 0);

              return (
                <div
                  key={stage.id}
                  className="w-72 sm:w-80 shrink-0 bg-slate-50/80 rounded-xl border border-slate-200/80 flex flex-col max-h-[calc(100vh-250px)]"
                >
                  {/* Column Header */}
                  <div className={`p-3 rounded-t-xl border-b ${stage.borderColor} ${stage.headerBg}`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span
                          className={`flex items-center justify-center w-5 h-5 rounded-full text-[11px] font-bold text-white ${stage.accentBar}`}
                        >
                          {stage.number}
                        </span>
                        <h3 className={`text-xs font-bold ${stage.headerText} truncate`}>{stage.nombre}</h3>
                      </div>
                      <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${stage.badgeBg} ${stage.badgeText}`}>
                        {stageOrders.length}
                      </span>
                    </div>

                    <div className="flex items-center justify-between mt-1.5 text-[11px] text-slate-500">
                      <span>Total en etapa:</span>
                      <span className="font-semibold text-slate-800">${stageTotal.toLocaleString('es-AR')}</span>
                    </div>
                  </div>

                  {/* Column Cards Container */}
                  <div className="p-2.5 space-y-2.5 overflow-y-auto flex-1 scrollbar-thin">
                    {stageOrders.length === 0 ? (
                      <div className="p-6 text-center border-2 border-dashed border-slate-200 rounded-lg text-slate-400">
                        <p className="text-xs">No hay clientes en esta etapa.</p>
                      </div>
                    ) : (
                      stageOrders.map((pedido) => {
                        const alert = computeClientAlert(pedido);
                        const isCritical = alert.nivel === 'critico';
                        const isCaution = alert.nivel === 'precaucion';
                        
                        const currentIdx = PIPELINE_STAGES.findIndex((s) => s.id === pedido.estado_logistico);
                        const prevStage = currentIdx > 0 ? PIPELINE_STAGES[currentIdx - 1] : null;
                        const nextStage = currentIdx >= 0 && currentIdx < PIPELINE_STAGES.length - 1 ? PIPELINE_STAGES[currentIdx + 1] : null;

                        return (
                          <div
                            key={pedido.id}
                            className={`bg-white rounded-lg p-3 border transition-all shadow-xs hover:shadow-md ${
                              isCritical
                                ? 'border-rose-300 bg-rose-50/20 ring-1 ring-rose-200'
                                : isCaution
                                ? 'border-amber-300 bg-amber-50/20'
                                : 'border-slate-200 hover:border-indigo-300'
                            }`}
                          >
                            {/* Card Top: Order Number, Contact Badge & Quick Alert Pill */}
                            <div className="flex items-center justify-between gap-1 mb-1.5">
                              <span className="text-[11px] font-mono font-bold text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded">
                                {pedido.numero_orden}
                              </span>

                              <div className="flex items-center gap-1">
                                {pedido.cliente?.tipo_contacto === 'arquitecto' && (
                                  <span className="text-[10px] font-semibold bg-purple-100 text-purple-800 px-1.5 py-0.2 rounded-full">
                                    Arq (10%)
                                  </span>
                                )}
                                {pedido.cliente?.tipo_contacto === 'decorador' && (
                                  <span className="text-[10px] font-semibold bg-pink-100 text-pink-800 px-1.5 py-0.2 rounded-full">
                                    Deco (8%)
                                  </span>
                                )}

                                {/* Semáforo Indicator */}
                                <span
                                  className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                                    isCritical ? 'bg-rose-500 animate-pulse' : isCaution ? 'bg-amber-500' : 'bg-emerald-500'
                                  }`}
                                  title={alert.mensaje}
                                />
                              </div>
                            </div>

                            {/* Client Name & Address */}
                            <div className="mb-2">
                              <h4
                                onClick={() => setSelectedPedidoId(pedido.id)}
                                className="text-xs font-bold text-slate-900 hover:text-indigo-600 transition-colors cursor-pointer truncate"
                                title={pedido.cliente?.nombre}
                              >
                                {pedido.cliente?.nombre || 'Cliente sin nombre'}
                              </h4>
                              <div className="flex items-center gap-1 text-[11px] text-slate-500 mt-0.5 truncate">
                                <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                                <span className="truncate">
                                  {pedido.direccion_obra}, {pedido.localidad_obra || ''}
                                </span>
                              </div>
                            </div>

                            {/* Status Tags: Pendiente de Pago & Pendiente de Entrega */}
                            <div className="space-y-1 mb-2">
                              {pedido.saldo_pendiente > 0 ? (
                                <div className="flex items-center justify-between bg-amber-50 border border-amber-200/80 rounded px-2 py-0.5 text-[10px]">
                                  <div className="flex items-center gap-1 font-bold text-amber-900">
                                    <DollarSign className="w-3 h-3 text-amber-600" />
                                    <span>Pendiente de Pago</span>
                                  </div>
                                  <span className="font-mono font-bold text-amber-800">
                                    ${pedido.saldo_pendiente.toLocaleString('es-AR')}
                                  </span>
                                </div>
                              ) : (
                                <div className="flex items-center gap-1 bg-emerald-50 border border-emerald-200/80 rounded px-2 py-0.5 text-[10px] text-emerald-800 font-semibold">
                                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                  <span>100% Saldado en Caja</span>
                                </div>
                              )}

                              {pedido.estado_logistico !== 'finalizado' ? (
                                <div className="flex items-center justify-between bg-slate-100 border border-slate-200 rounded px-2 py-0.5 text-[10px] text-slate-700">
                                  <div className="flex items-center gap-1 font-medium">
                                    <Clock className="w-3 h-3 text-indigo-600 shrink-0" />
                                    <span>Pendiente de Entrega</span>
                                  </div>
                                  <span className="text-slate-500 font-semibold truncate">
                                    {stage.shortLabel}
                                  </span>
                                </div>
                              ) : (
                                <div className="flex items-center gap-1 bg-emerald-50 border border-emerald-200 rounded px-2 py-0.5 text-[10px] text-emerald-800 font-semibold">
                                  <Check className="w-3 h-3 text-emerald-600 shrink-0" />
                                  <span>Trabajo Entregado & Finalizado</span>
                                </div>
                              )}
                            </div>

                            {/* Alert Banner inside card if critical or caution */}
                            {alert.nivel !== 'optimo' && (
                              <div
                                className={`text-[10px] font-medium p-1.5 rounded-md mb-2 flex items-start gap-1.5 ${
                                  isCritical
                                    ? 'bg-rose-100/90 text-rose-800 border border-rose-200'
                                    : 'bg-amber-100/90 text-amber-800 border border-amber-200'
                                }`}
                              >
                                <AlertTriangle className="w-3 h-3 shrink-0 mt-0.5" />
                                <span className="leading-tight">{alert.mensaje}</span>
                              </div>
                            )}

                            {/* Money & Debt Summary */}
                            <div className="bg-slate-50 p-2 rounded-md border border-slate-100 mb-2.5">
                              <div className="flex items-center justify-between text-[11px]">
                                <span className="text-slate-500">Monto Total:</span>
                                <span className="font-bold text-slate-900">${pedido.total.toLocaleString('es-AR')}</span>
                              </div>
                              <div className="flex items-center justify-between text-[11px] mt-0.5">
                                <span className="text-slate-500">Saldo Pendiente:</span>
                                <span
                                  className={`font-bold ${
                                    pedido.saldo_pendiente === 0 ? 'text-emerald-700' : 'text-amber-700'
                                  }`}
                                >
                                  {pedido.saldo_pendiente === 0
                                    ? '✓ 100% Pagado'
                                    : `$${pedido.saldo_pendiente.toLocaleString('es-AR')}`}
                                </span>
                              </div>
                              {/* Payment Progress Bar */}
                              <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden mt-1.5">
                                <div
                                  className="bg-emerald-500 h-full transition-all"
                                  style={{
                                    width: `${Math.min(
                                      100,
                                      Math.round(((pedido.total - pedido.saldo_pendiente) / pedido.total) * 100)
                                    )}%`,
                                  }}
                                />
                              </div>
                            </div>

                            {/* 3 OBLIGATORY CRONOGRAMA DATES ON CARD: Entrada, Visita Relevamiento, Instalación */}
                            <div className="space-y-1 mb-2 pt-1 border-t border-slate-100">
                              {/* 1. Fecha de Entrada */}
                              <div className="flex items-center justify-between text-[10px] bg-slate-50 px-2 py-1 rounded border border-slate-200/70">
                                <span className="font-medium text-slate-600 flex items-center gap-1">
                                  <Clock className="w-3 h-3 text-slate-400" />
                                  <span>Entrada:</span>
                                </span>
                                <span className="font-mono text-slate-700">
                                  {formatDateTime(pedido.creado_at) || 'Reciente'}
                                </span>
                              </div>

                              {/* 2. Fecha y Hora de Visita para Relevamiento */}
                              <div className="flex items-center justify-between text-[10px] bg-indigo-50/80 text-indigo-900 px-2 py-1 rounded border border-indigo-100">
                                <span className="font-semibold flex items-center gap-1">
                                  <Calendar className="w-3 h-3 text-indigo-600" />
                                  <span>Visita Relev.:</span>
                                </span>
                                <span className="font-mono font-bold text-indigo-800">
                                  {pedido.fecha_relevamiento ? formatDateTime(pedido.fecha_relevamiento) : 'Sin agendar'}
                                </span>
                              </div>

                              {/* 3. Fecha y Hora de Instalación */}
                              <div className="flex items-center justify-between text-[10px] bg-emerald-50/90 text-emerald-950 px-2 py-1 rounded border border-emerald-200/80">
                                <span className="font-semibold flex items-center gap-1">
                                  <Calendar className="w-3 h-3 text-emerald-600" />
                                  <span>Instalación:</span>
                                </span>
                                <span className="font-mono font-bold text-emerald-800">
                                  {pedido.fecha_instalacion_pactada ? formatDateTime(pedido.fecha_instalacion_pactada) : 'A coordinar'}
                                </span>
                              </div>
                            </div>

                            {/* Assigned Operario & Quick Date Edit Button */}
                            <div className="flex items-center justify-between text-[10px] text-slate-500 mb-2">
                              <div className="flex items-center gap-1 truncate">
                                <User className="w-3 h-3 text-slate-400" />
                                <span className="truncate">{pedido.instalador_nombre || 'Instalador a asignar'}</span>
                              </div>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setDatesModalPedido(pedido);
                                }}
                                className="flex items-center gap-1 text-[10px] font-semibold text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-1.5 py-0.5 rounded transition-colors cursor-pointer"
                                title="Editar fecha de entrada, visita o instalación"
                              >
                                <Calendar className="w-3 h-3" />
                                <span>Agendar Fechas</span>
                              </button>
                            </div>

                            {/* DOS BOTONCITOS PRINCIPALES PARA AVANZAR Y RETROCEDER EN EL PROCESO */}
                            <div className="grid grid-cols-2 gap-1.5 pt-1.5 mb-2 border-t border-slate-100">
                              <button
                                type="button"
                                disabled={!prevStage}
                                onClick={(e) => handleMoveStage(pedido, 'prev', e)}
                                className={`flex items-center justify-center gap-1 py-1.5 px-2 rounded-md text-[11px] font-semibold border transition-all cursor-pointer ${
                                  prevStage
                                    ? 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100 hover:border-slate-300 hover:text-slate-900 active:scale-95 shadow-2xs'
                                    : 'bg-slate-50 border-slate-100 text-slate-300 cursor-not-allowed opacity-40'
                                }`}
                                title={prevStage ? `Retroceder a: ${prevStage.nombre}` : 'Etapa inicial'}
                              >
                                <ChevronLeft className="w-3.5 h-3.5 shrink-0" />
                                <span>Retroceder</span>
                              </button>

                              <button
                                type="button"
                                disabled={!nextStage}
                                onClick={(e) => handleMoveStage(pedido, 'next', e)}
                                className={`flex items-center justify-center gap-1 py-1.5 px-2 rounded-md text-[11px] font-bold border transition-all cursor-pointer ${
                                  nextStage
                                    ? 'bg-indigo-600 border-indigo-600 text-white hover:bg-indigo-700 active:scale-95 shadow-xs'
                                    : 'bg-emerald-50 border-emerald-200 text-emerald-700 cursor-default opacity-80'
                                }`}
                                title={nextStage ? `Avanzar a: ${nextStage.nombre}` : 'Proceso finalizado'}
                              >
                                {nextStage ? (
                                  <>
                                    <span>Avanzar</span>
                                    <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                                  </>
                                ) : (
                                  <>
                                    <Check className="w-3.5 h-3.5 shrink-0" />
                                    <span>Finalizado</span>
                                  </>
                                )}
                              </button>
                            </div>

                            {/* Secondary Actions Toolbar: WhatsApp, Ficha 360, Pago Parcial */}
                            <div className="flex items-center justify-between gap-1 pt-1 border-t border-slate-100 text-[10px]">
                              <div className="flex items-center gap-1">
                                {/* Open WhatsApp */}
                                <button
                                  type="button"
                                  onClick={() => openWhatsAppModal(pedido)}
                                  className="flex items-center gap-1 px-2 py-1 rounded text-emerald-700 bg-emerald-50 hover:bg-emerald-100 transition-colors cursor-pointer font-medium"
                                  title="Enviar WhatsApp automático según etapa"
                                >
                                  <MessageSquare className="w-3 h-3 text-emerald-600" />
                                  <span>WhatsApp</span>
                                </button>

                                {/* 360 View */}
                                <button
                                  type="button"
                                  onClick={() => setSelectedPedidoId(pedido.id)}
                                  className="flex items-center gap-1 px-2 py-1 rounded text-indigo-700 bg-indigo-50 hover:bg-indigo-100 transition-colors cursor-pointer font-medium"
                                  title="Ver ficha 360° del cliente"
                                >
                                  <Eye className="w-3 h-3 text-indigo-600" />
                                  <span>Ficha</span>
                                </button>
                              </div>

                              {pedido.saldo_pendiente > 0 ? (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setPartialPaymentPedido(pedido);
                                  }}
                                  className="flex items-center gap-1 px-2 py-1 rounded text-emerald-800 bg-emerald-100 hover:bg-emerald-200 transition-colors cursor-pointer font-bold shadow-2xs"
                                  title="Ingresar pago parcial, seña o saldo"
                                >
                                  <DollarSign className="w-3 h-3 text-emerald-700" />
                                  <span>Pago Parcial</span>
                                </button>
                              ) : (
                                <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                                  ✓ Saldado
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* FUNNEL CONVERSION TABLE VIEW */
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Embudo de Conversión & Lead Time por Etapa</h3>
              <p className="text-xs text-slate-500">Métricas de volumen, valorización económica y ratio de pase.</p>
            </div>
            <span className="text-xs font-semibold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-md border border-indigo-200">
              Conversión Global: 87.5%
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {PIPELINE_STAGES.map((stg) => {
              const stageOrders = ordersByStage[stg.id] || [];
              const stageTotal = stageOrders.reduce((acc, p) => acc + p.total, 0);
              const percentage =
                pipelineMetrics.totalOrders > 0
                  ? Math.round((stageOrders.length / pipelineMetrics.totalOrders) * 100)
                  : 0;

              return (
                <div key={stg.id} className="p-3.5 hover:bg-slate-50 transition-colors flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 w-1/3">
                    <span
                      className={`flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold text-white shrink-0 ${stg.accentBar}`}
                    >
                      {stg.number}
                    </span>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800">{stg.nombre}</h4>
                      <p className="text-[11px] text-slate-400 truncate">{stg.description}</p>
                    </div>
                  </div>

                  {/* Visual Bar */}
                  <div className="flex-1 max-w-xs">
                    <div className="flex items-center justify-between text-[11px] mb-1">
                      <span className="text-slate-500 font-medium">{stageOrders.length} clientes</span>
                      <span className="text-slate-700 font-bold">{percentage}%</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div className={`h-full ${stg.accentBar}`} style={{ width: `${percentage}%` }} />
                    </div>
                  </div>

                  <div className="text-right w-36 shrink-0">
                    <span className="text-xs font-bold text-slate-900 block">${stageTotal.toLocaleString('es-AR')}</span>
                    <span className="text-[10px] text-slate-400">acumulado en etapa</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 5. CUSTOMER 360° JOURNEY DRAWER / MODAL */}
      {selectedPedido && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex justify-end">
          <div className="bg-white w-full max-w-2xl min-h-screen shadow-2xl p-6 flex flex-col justify-between overflow-y-auto">
            <div className="space-y-6">
              {/* Drawer Header */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-indigo-600 text-white font-bold text-sm">
                    {selectedPedido.numero_orden}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{selectedPedido.cliente?.nombre}</h3>
                    <p className="text-xs text-slate-500">{selectedPedido.direccion_obra}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedPedidoId(null)}
                  className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Customer Journey Stage Progress */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Trazabilidad del Proceso (Customer Journey)
                  </h4>

                  {/* Quick Advance / Retreat buttons inside Drawer */}
                  <div className="flex items-center gap-1.5">
                    {(() => {
                      const curIdx = PIPELINE_STAGES.findIndex((s) => s.id === selectedPedido.estado_logistico);
                      const prevStg = curIdx > 0 ? PIPELINE_STAGES[curIdx - 1] : null;
                      const nextStg = curIdx >= 0 && curIdx < PIPELINE_STAGES.length - 1 ? PIPELINE_STAGES[curIdx + 1] : null;

                      return (
                        <>
                          <button
                            type="button"
                            disabled={!prevStg}
                            onClick={() => handleMoveStage(selectedPedido, 'prev')}
                            className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold border transition-all cursor-pointer ${
                              prevStg
                                ? 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100 hover:text-slate-900 active:scale-95'
                                : 'bg-slate-50 border-slate-100 text-slate-300 cursor-not-allowed opacity-40'
                            }`}
                            title={prevStg ? `Retroceder a: ${prevStg.nombre}` : 'Etapa inicial'}
                          >
                            <ChevronLeft className="w-3.5 h-3.5" />
                            <span>Retroceder</span>
                          </button>

                          <button
                            type="button"
                            disabled={!nextStg}
                            onClick={() => handleMoveStage(selectedPedido, 'next')}
                            className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold border transition-all cursor-pointer ${
                              nextStg
                                ? 'bg-indigo-600 border-indigo-600 text-white hover:bg-indigo-700 active:scale-95 shadow-xs'
                                : 'bg-emerald-50 border-emerald-200 text-emerald-700 cursor-default opacity-80'
                            }`}
                            title={nextStg ? `Avanzar a: ${nextStg.nombre}` : 'Proceso finalizado'}
                          >
                            {nextStg ? (
                              <>
                                <span>Avanzar</span>
                                <ChevronRight className="w-3.5 h-3.5" />
                              </>
                            ) : (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                <span>Finalizado</span>
                              </>
                            )}
                          </button>
                        </>
                      );
                    })()}
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {PIPELINE_STAGES.map((stg) => {
                    const currentIdx = PIPELINE_STAGES.findIndex((s) => s.id === selectedPedido.estado_logistico);
                    const isPassed = stg.number <= (currentIdx !== -1 ? currentIdx + 1 : 1);
                    const isCurrent = stg.id === selectedPedido.estado_logistico;

                    return (
                      <div
                        key={stg.id}
                        onClick={() => {
                          werkosStore.updatePedidoEstado(
                            selectedPedido.id,
                            stg.id,
                            `Cambio directo de etapa a ${stg.nombre} desde ficha 360`
                          );
                        }}
                        className={`p-2 rounded-lg border text-center transition-all cursor-pointer ${
                          isCurrent
                            ? 'bg-indigo-50 border-indigo-500 ring-2 ring-indigo-200'
                            : isPassed
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                            : 'bg-slate-50 border-slate-200 text-slate-400 opacity-60'
                        }`}
                      >
                        <span className="text-[10px] font-bold block truncate">{stg.shortLabel}</span>
                        <span className="text-[9px] block text-slate-500">
                          {isCurrent ? '• Actual' : isPassed ? '✓ Completado' : 'Pendiente'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Status Badges in Drawer */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Cobro */}
                <div className={`p-3 rounded-xl border flex items-center justify-between ${
                  selectedPedido.saldo_pendiente > 0
                    ? 'bg-amber-50 border-amber-200 text-amber-900'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                }`}>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider block opacity-75">
                      Estado de Pago
                    </span>
                    <span className="text-xs font-bold block">
                      {selectedPedido.saldo_pendiente > 0
                        ? `Pendiente de Pago: $${selectedPedido.saldo_pendiente.toLocaleString('es-AR')}`
                        : '✓ 100% Saldado en Caja'}
                    </span>
                  </div>
                  {selectedPedido.saldo_pendiente > 0 && onRegisterPayment && (
                    <button
                      type="button"
                      onClick={() => {
                        onRegisterPayment(selectedPedido.id);
                        setSelectedPedidoId(null);
                      }}
                      className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded text-xs font-bold cursor-pointer"
                    >
                      Cobrar
                    </button>
                  )}
                </div>

                {/* Entrega */}
                <div className={`p-3 rounded-xl border flex items-center justify-between ${
                  selectedPedido.estado_logistico !== 'finalizado'
                    ? 'bg-indigo-50 border-indigo-200 text-indigo-900'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                }`}>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider block opacity-75">
                      Estado del Trabajo
                    </span>
                    <span className="text-xs font-bold block">
                      {selectedPedido.estado_logistico !== 'finalizado'
                        ? '📦 Pendiente de Entrega / En Proceso'
                        : '✓ Trabajo Entregado & Finalizado'}
                    </span>
                  </div>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-white/70 border border-current">
                    {PIPELINE_STAGES.find((s) => s.id === selectedPedido.estado_logistico)?.shortLabel || selectedPedido.estado_logistico}
                  </span>
                </div>
              </div>

              {/* Contact Data & Actions */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
                      Contacto del Cliente
                    </span>
                    <span className="text-sm font-bold text-slate-900">{selectedPedido.cliente?.nombre}</span>
                    <div className="flex items-center gap-3 text-xs text-slate-600 mt-1">
                      <span className="flex items-center gap-1">
                        <Phone className="w-3 h-3 text-slate-400" />
                        {selectedPedido.cliente?.telefono}
                      </span>
                      <span>•</span>
                      <span>{selectedPedido.cliente?.email}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openWhatsAppModal(selectedPedido)}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </button>
                    {onRegisterPayment && (
                      <button
                        type="button"
                        onClick={() => {
                          onRegisterPayment(selectedPedido.id);
                          setSelectedPedidoId(null);
                        }}
                        className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                      >
                        <DollarSign className="w-3.5 h-3.5" />
                        <span>Cobrar</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Items Summary */}
              <div>
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Cortinas & Ambientes ({selectedOrderItems.length})
                </h4>
                <div className="space-y-2">
                  {selectedOrderItems.map((itm) => (
                    <div
                      key={itm.id}
                      className="p-3 bg-white rounded-lg border border-slate-200 flex items-center justify-between text-xs"
                    >
                      <div>
                        <span className="font-bold text-slate-900 block">{itm.ambiente}</span>
                        <span className="text-slate-500 text-[11px]">
                          {itm.detalle_tecnico.ancho_mm}mm × {itm.detalle_tecnico.alto_mm}mm • {itm.detalle_tecnico.tela_sku}
                        </span>
                      </div>
                      <span className="font-bold text-indigo-700">${itm.subtotal_item.toLocaleString('es-AR')}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Cronograma de 3 Fechas en Ficha 360° */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Cronograma de Obra & Fechas</span>
                  </h4>
                  <button
                    type="button"
                    onClick={() => setDatesModalPedido(selectedPedido)}
                    className="flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800 bg-white hover:bg-indigo-50 px-2 py-1 rounded-md border border-indigo-200 shadow-2xs transition-colors cursor-pointer"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Modificar Fechas</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                  {/* 1. Entrada */}
                  <div className="bg-white p-2.5 rounded-lg border border-slate-200 space-y-0.5">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">1. Entrada</span>
                    <span className="font-semibold text-slate-800 block">
                      {formatDateTime(selectedPedido.creado_at) || 'Reciente'}
                    </span>
                  </div>

                  {/* 2. Visita Relevamiento */}
                  <div className="bg-indigo-50/60 p-2.5 rounded-lg border border-indigo-200 space-y-0.5">
                    <span className="text-[10px] uppercase font-bold text-indigo-700 block">2. Visita Relevamiento</span>
                    <span className="font-bold text-indigo-900 block">
                      {selectedPedido.fecha_relevamiento
                        ? formatDateTime(selectedPedido.fecha_relevamiento)
                        : 'Sin agendar'}
                    </span>
                  </div>

                  {/* 3. Instalación */}
                  <div className="bg-emerald-50/60 p-2.5 rounded-lg border border-emerald-200 space-y-0.5">
                    <span className="text-[10px] uppercase font-bold text-emerald-700 block">3. Instalación</span>
                    <span className="font-bold text-emerald-950 block">
                      {selectedPedido.fecha_instalacion_pactada
                        ? formatDateTime(selectedPedido.fecha_instalacion_pactada)
                        : 'A coordinar'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-200/60">
                  <span>Instalador Asignado: <strong>{selectedPedido.instalador_nombre || 'Sin asignar'}</strong></span>
                  {selectedPedido.fecha_prometida_taller && (
                    <span>Prometido Taller: <strong>{new Date(selectedPedido.fecha_prometida_taller).toLocaleDateString('es-AR')}</strong></span>
                  )}
                </div>
              </div>

              {/* Financial Progress & Partial Payments */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Cobros & Pagos Parciales</span>
                  </h4>
                  {selectedPedido.saldo_pendiente > 0 && (
                    <button
                      type="button"
                      onClick={() => setPartialPaymentPedido(selectedPedido)}
                      className="flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-xs transition-colors cursor-pointer"
                    >
                      <DollarSign className="w-3.5 h-3.5" />
                      <span>Ingresar Pago Parcial</span>
                    </button>
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Subtotal Materiales:</span>
                    <span className="font-semibold text-slate-800">${selectedPedido.subtotal_materiales.toLocaleString('es-AR')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Instalación y Flete:</span>
                    <span className="font-semibold text-slate-800">${selectedPedido.subtotal_instalacion.toLocaleString('es-AR')}</span>
                  </div>
                  <div className="flex justify-between pt-1 border-t border-slate-100 text-sm font-bold">
                    <span>Total Cotizado:</span>
                    <span className="text-indigo-700">${selectedPedido.total.toLocaleString('es-AR')}</span>
                  </div>
                  <div className="flex justify-between text-sm font-bold text-amber-700">
                    <span>Saldo Pendiente Actual:</span>
                    <span>${selectedPedido.saldo_pendiente.toLocaleString('es-AR')}</span>
                  </div>
                </div>

                {/* List of Previous Payments */}
                {(() => {
                  const txs = transacciones.filter((t) => t.pedido_id === selectedPedido.id);
                  if (txs.length === 0) return null;
                  return (
                    <div className="pt-2 border-t border-slate-100 space-y-1.5">
                      <span className="text-[11px] font-bold text-slate-700 block">
                        Pagos Acreditados en esta Orden ({txs.length}):
                      </span>
                      <div className="space-y-1 max-h-28 overflow-y-auto">
                        {txs.map((t) => (
                          <div
                            key={t.id}
                            className="flex items-center justify-between p-2 bg-slate-50 rounded border border-slate-200 text-[11px]"
                          >
                            <div>
                              <span className="font-bold text-slate-900">${t.monto.toLocaleString('es-AR')}</span>
                              <span className="text-slate-500 ml-1">({t.destino} - {t.medio_pago})</span>
                              <span className="text-slate-400 block text-[10px]">
                                {t?.creado_at ? new Date(t.creado_at).toLocaleDateString('es-AR') : 'Reciente'} por {t?.creado_by || 'Sistema'}
                              </span>
                            </div>
                            <span className="px-1.5 py-0.5 bg-emerald-100 text-emerald-800 rounded font-semibold text-[10px]">
                              Acreditado
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
              {selectedPedido.saldo_pendiente > 0 && (
                <button
                  type="button"
                  onClick={() => setPartialPaymentPedido(selectedPedido)}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <DollarSign className="w-4 h-4" />
                  <span>Cobrar / Pago Parcial</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelectedPedidoId(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-colors cursor-pointer ml-auto"
              >
                Cerrar Ficha
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE PAGOS PARCIALES */}
      <PartialPaymentModal
        isOpen={!!partialPaymentPedido}
        onClose={() => setPartialPaymentPedido(null)}
        pedido={partialPaymentPedido}
      />

      {/* MODAL DE EDICIÓN DE FECHAS & HORARIOS */}
      <OrderDatesModal
        isOpen={!!datesModalPedido}
        onClose={() => setDatesModalPedido(null)}
        pedido={datesModalPedido}
      />

      {/* 6. WHATSAPP TEMPLATE MODAL */}
      {whatsAppModalData && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-emerald-600 text-white">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">
                  Mensaje para {whatsAppModalData.pedido.cliente?.nombre}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setWhatsAppModalData(null)}
                className="p-1 rounded text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Template Selector */}
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                Plantilla sugerida según etapa:
              </label>
              <div className="grid grid-cols-2 gap-1.5 text-xs">
                {[
                  '1. Coordinar Medición',
                  '2. Envío Presupuesto',
                  '3. Ingreso a Taller',
                  '4. Listo para Instalar',
                  '5. Recordatorio Saldo / Deudor',
                  '6. Agradecimiento y Postventa',
                ].map((tpl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      const msg = generateWhatsAppMessage(whatsAppModalData.pedido, idx);
                      setWhatsAppModalData({
                        ...whatsAppModalData,
                        templateIndex: idx,
                        customText: msg,
                      });
                    }}
                    className={`px-2.5 py-1.5 rounded-lg border text-left text-[11px] font-medium transition-all cursor-pointer ${
                      whatsAppModalData.templateIndex === idx
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-900 font-bold'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {tpl}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Texto del Mensaje (Editable):
              </label>
              <textarea
                rows={5}
                value={whatsAppModalData.customText}
                onChange={(e) =>
                  setWhatsAppModalData({
                    ...whatsAppModalData,
                    customText: e.target.value,
                  })
                }
                className="w-full p-2.5 text-xs border border-slate-200 rounded-lg focus:border-emerald-500 focus:outline-hidden text-slate-800"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setWhatsAppModalData(null)}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSendWhatsApp}
                className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Abrir en WhatsApp</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 7. STATUS CHANGE CONFIRMATION MODAL */}
      {statusChangeTarget && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-200">
              <div className="p-2 rounded-lg bg-indigo-600 text-white">
                <GitMerge className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Cambiar Etapa de Proceso</h3>
                <p className="text-xs text-slate-500">{statusChangeTarget.pedido.numero_orden} - {statusChangeTarget.pedido.cliente?.nombre}</p>
              </div>
            </div>

            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs">
              <span className="text-slate-400 block mb-1">Moviendo a la etapa:</span>
              <span className="font-bold text-indigo-800 text-sm">
                {PIPELINE_STAGES.find((s) => s.id === statusChangeTarget.newStatus)?.nombre || statusChangeTarget.newStatus}
              </span>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Nota de Auditoría / Motivo:
              </label>
              <input
                type="text"
                value={auditNote}
                onChange={(e) => setAuditNote(e.target.value)}
                placeholder="Ej: Seña recibida, cortinas cortadas en taller..."
                className="w-full p-2 text-xs border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-hidden"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setStatusChangeTarget(null)}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmStatusChange}
                className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors cursor-pointer"
              >
                Confirmar Cambio
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 8. NEW PROSPECT / LEAD MODAL */}
      {isNewLeadOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-indigo-600 text-white">
                  <Plus className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">Ingresar Nuevo Prospecto al Pipeline</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsNewLeadOpen(false)}
                className="p-1 rounded text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateNewLead} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Nombre del Cliente / Estudio *
                  </label>
                  <input
                    type="text"
                    required
                    value={newLeadName}
                    onChange={(e) => setNewLeadName(e.target.value)}
                    placeholder="Ej: Sofía Benítez"
                    className="w-full p-2 text-xs border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Tipo de Contacto
                  </label>
                  <select
                    value={newLeadType}
                    onChange={(e) => setNewLeadType(e.target.value as any)}
                    className="w-full p-2 text-xs border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-hidden bg-white"
                  >
                    <option value="cliente_final">Cliente Particular</option>
                    <option value="arquitecto">Arquitecto / Estudio (10% com.)</option>
                    <option value="decorador">Decorador de Interiores (8% com.)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Teléfono / WhatsApp *
                  </label>
                  <input
                    type="text"
                    required
                    value={newLeadPhone}
                    onChange={(e) => setNewLeadPhone(e.target.value)}
                    placeholder="+54 9 11 4455-6677"
                    className="w-full p-2 text-xs border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    value={newLeadEmail}
                    onChange={(e) => setNewLeadEmail(e.target.value)}
                    placeholder="contacto@cliente.com"
                    className="w-full p-2 text-xs border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Dirección de Obra *
                  </label>
                  <input
                    type="text"
                    required
                    value={newLeadAddress}
                    onChange={(e) => setNewLeadAddress(e.target.value)}
                    placeholder="Av. del Libertador 3200"
                    className="w-full p-2 text-xs border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Localidad / Barrio
                  </label>
                  <input
                    type="text"
                    value={newLeadCity}
                    onChange={(e) => setNewLeadCity(e.target.value)}
                    placeholder="Palermo, CABA"
                    className="w-full p-2 text-xs border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Etapa Inicial
                  </label>
                  <select
                    value={newLeadStage}
                    onChange={(e) => setNewLeadStage(e.target.value as any)}
                    className="w-full p-2 text-xs border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-hidden bg-white"
                  >
                    <option value="contacto_inicial">1. Contacto / Solicitud</option>
                    <option value="relevamiento_pendiente">2. Medición & Relevamiento</option>
                    <option value="presupuesto_emitido">3. Presupuesto Emitido</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Monto Estimado ($ ARS)
                  </label>
                  <input
                    type="number"
                    value={newLeadAmount}
                    onChange={(e) => setNewLeadAmount(e.target.value)}
                    placeholder="850000"
                    className="w-full p-2 text-xs border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Notas y Requerimientos de Cortinas
                </label>
                <textarea
                  rows={2}
                  value={newLeadNotes}
                  onChange={(e) => setNewLeadNotes(e.target.value)}
                  placeholder="Ej: Quiere cortinas roller screen 5% en living y blackout motorizado en dormitorio..."
                  className="w-full p-2 text-xs border border-slate-200 rounded-lg focus:border-indigo-500 focus:outline-hidden"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsNewLeadOpen(false)}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors cursor-pointer"
                >
                  Guardar en Pipeline
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
