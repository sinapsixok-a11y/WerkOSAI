/**
 * @license
 * WerkOS - Vista B: Interfaz Móvil de Campo para Medidor / Instalador en Obra
 * (Professional Polish Design Theme)
 */

import React, { useState, useEffect } from 'react';
import {
  Smartphone,
  Bluetooth,
  BluetoothSearching,
  BluetoothConnected,
  Mic,
  CalendarX,
  PackageCheck,
  Package,
  MapPin,
  Phone,
  Navigation,
  CheckCircle2,
  Delete,
  Plus,
  Layers,
  ChevronDown,
  Sparkles,
  AlertCircle,
  Clock,
  Ruler,
  MessageSquare,
  FileCheck,
  Camera,
  Scissors,
  Calculator,
  ArrowRight,
  Info,
  Upload,
  Image as ImageIcon,
  Maximize2,
  Check,
  PenTool,
  Sun,
  Moon,
} from 'lucide-react';
import { Pedido, PedidoItem, TipoProductoCortineria, TipoAbertura, FotoMedicionLaser } from '../../types/werkos';
import { werkosStore, calculateCortinaPrice, TipoPlantillaWhatsApp } from '../../services/store';
import { VoiceRecorderModal } from '../audio/VoiceRecorderModal';
import { WhatsAppQuickModal } from '../whatsapp/WhatsAppQuickModal';
import { RemitoDigitalModal } from '../remitos/RemitoDigitalModal';
import { LaserPhotoAnnotationsModal } from '../laser/LaserPhotoAnnotationsModal';
import { EditorAnotacionesObstaculosModal } from './EditorAnotacionesObstaculosModal';
import { HojaTallerModal } from '../taller/HojaTallerModal';
import { SemaforoDemoraBadge } from '../demoras/SemaforoDemoraBadge';
import { MaterialesObraPanel } from './MaterialesObraPanel';
import { RegistrarFaltanteModal } from './RegistrarFaltanteModal';
import { ModalNuevoAmbienteMedida } from './ModalNuevoAmbienteMedida';
import { AmbienteFotosGallery } from './AmbienteFotosGallery';
import { OfflineSyncBar } from './OfflineSyncBar';
import { triggerLaserHapticFeedback } from '../../services/hapticAudio';
import { QrClienteModal } from '../remitos/QrClienteModal';
import { SimuladorCortinaModal } from '../simulador/SimuladorCortinaModal';
import { RutaOptimizadaModal } from './RutaOptimizadaModal';
import { QrCobroDinamicoModal } from '../caja/QrCobroDinamicoModal';
import {
  analyzeWallPhotoWithGeminiVision,
  GeminiVisionWallAnalysisResult,
} from '../../services/aiRoomMeasurementService';
import { AuvoDeskQrModal } from '../fsm/AuvoDeskQrModal';
import { GeocercaObraModal } from '../fsm/GeocercaObraModal';
import { ControlVehiculosModal } from '../fsm/ControlVehiculosModal';
import { EncuestaNpsModal } from '../fsm/EncuestaNpsModal';
import { CatalogoMuestrarioOfflineModal } from '../fsm/CatalogoMuestrarioOfflineModal';
import { FsmHubModal } from '../fsm/FsmHubModal';
import { QuickExpenseUpload } from '../mobile/QuickExpenseUpload';
import { FieldInvoicingModal } from '../mobile/FieldInvoicingModal';
import { UpgradePlanModal } from '../suscripcion/UpgradePlanModal';
import { QrCode, ShieldCheck, Truck, Star, Fuel, Receipt } from 'lucide-react';

interface RecommendedMarginResult {
  etiquetaProducto: string;
  margenAncho: number;
  margenAlto: number;
  motivoAncho: string;
  motivoAlto: string;
  anchoCalculado: number;
  altoCalculado: number;
}

function getRecommendedMargin(
  tipoProducto: TipoProductoCortineria,
  tipoInstalacion: 'fuera_vano' | 'dentro_vano',
  anchoMm: number,
  altoMm: number
): RecommendedMarginResult {
  let etiquetaProducto = 'Cortina';
  let margenAncho = 0;
  let margenAlto = 0;
  let motivoAncho = '';
  let motivoAlto = '';

  switch (tipoProducto) {
    case 'toldo':
      etiquetaProducto = 'Toldo';
      margenAncho = +20; // +20mm para holgura de brazos/soportes
      margenAlto = +0;
      motivoAncho = '+20mm recomendado para anclaje de soportes laterales y brazos';
      motivoAlto = 'Caída y pendiente fijada según soporte exterior';
      break;

    case 'roller':
      etiquetaProducto = 'Roller';
      if (tipoInstalacion === 'fuera_vano') {
        margenAncho = +100;
        margenAlto = +150;
        motivoAncho = '+100mm (+50mm c/lado) para evitar paso de luz';
        motivoAlto = '+150mm para rollo superior y caída de contrapeso';
      } else {
        margenAncho = -10;
        margenAlto = 0;
        motivoAncho = '-10mm holgura de vano para cabezal y punteras';
        motivoAlto = 'Alto exacto de vano (sin descuento)';
      }
      break;

    case 'tradicional':
      etiquetaProducto = 'Tradicional';
      if (tipoInstalacion === 'fuera_vano') {
        margenAncho = +200;
        margenAlto = -20;
        motivoAncho = '+200mm (+100mm c/lado) para repliegue y vuelo estético';
        motivoAlto = '-20mm despeje al piso/zócalo para caída libre';
      } else {
        margenAncho = -15;
        margenAlto = -20;
        motivoAncho = '-15mm holgura de riel embutido';
        motivoAlto = '-20mm despeje al piso';
      }
      break;

    case 'bandas':
      etiquetaProducto = 'Bandas';
      if (tipoInstalacion === 'fuera_vano') {
        margenAncho = +150;
        margenAlto = -15;
        motivoAncho = '+150mm cruce perimetral exterior';
        motivoAlto = '-15mm despeje al piso';
      } else {
        margenAncho = -10;
        margenAlto = -20;
        motivoAncho = '-10mm holgura cabezal de riel';
        motivoAlto = '-20mm despeje inferior de láminas';
      }
      break;

    default:
      etiquetaProducto = 'Cortina';
      if (tipoInstalacion === 'fuera_vano') {
        margenAncho = +100;
        margenAlto = +100;
        motivoAncho = '+100mm cruce perimetral sobremarco';
        motivoAlto = '+100mm fijación superior';
      } else {
        margenAncho = -10;
        margenAlto = -10;
        motivoAncho = '-10mm descuento de holgura';
        motivoAlto = '-10mm holgura vertical';
      }
      break;
  }

  return {
    etiquetaProducto,
    margenAncho,
    margenAlto,
    motivoAncho,
    motivoAlto,
    anchoCalculado: Math.max(100, anchoMm + margenAncho),
    altoCalculado: Math.max(100, altoMm + margenAlto),
  };
}

interface MobileFieldAppProps {
  initialPedidoId?: string;
  onOpenPinModal: () => void;
}

export const MobileFieldApp: React.FC<MobileFieldAppProps> = ({
  initialPedidoId,
  onOpenPinModal,
}) => {
  const store = werkosStore.getState();
  const { pedidos, items, activeOperario } = store;

  // WerkOS v1.8: Granular Multi-Role & Filter Assigned Only
  const isStrictlyInstaller = werkosStore.isCurrentStrictlyInstaller();
  const shouldFilterAssignedOnly = werkosStore.shouldCurrentUserFilterAssignedOnly();
  const currentUser = werkosStore.getCurrentUser();

  // Filter orders assigned or pending measurement / install
  const activeOrders = pedidos.filter((p) => {
    if (p.estado_logistico === 'finalizado') return false;
    if (shouldFilterAssignedOnly && currentUser) {
      const userFirstName = currentUser.nombre.toLowerCase().split(' ')[0];
      const matchInstalador =
        p.operario_instalador_id === currentUser.id ||
        (p.operario_instalador_nombre &&
          p.operario_instalador_nombre.toLowerCase().includes(userFirstName));
      const matchMedidor =
        p.operario_medidor_id === currentUser.id ||
        (p.operario_medidor_nombre &&
          p.operario_medidor_nombre.toLowerCase().includes(userFirstName));
      return matchInstalador || matchMedidor;
    }
    return true;
  }).length > 0
    ? pedidos.filter((p) => {
        if (p.estado_logistico === 'finalizado') return false;
        if (shouldFilterAssignedOnly && currentUser) {
          const userFirstName = currentUser.nombre.toLowerCase().split(' ')[0];
          const matchInstalador =
            p.operario_instalador_id === currentUser.id ||
            (p.operario_instalador_nombre &&
              p.operario_instalador_nombre.toLowerCase().includes(userFirstName));
          const matchMedidor =
            p.operario_medidor_id === currentUser.id ||
            (p.operario_medidor_nombre &&
              p.operario_medidor_nombre.toLowerCase().includes(userFirstName));
          return matchInstalador || matchMedidor;
        }
        return true;
      })
    : pedidos.filter((p) => p.estado_logistico !== 'finalizado');

  const [selectedPedidoId, setSelectedPedidoId] = useState<string>(
    initialPedidoId || activeOrders[0]?.id || ''
  );

  const selectedPedido = pedidos.find((p) => p.id === selectedPedidoId) || activeOrders[0];
  const orderItems = items.filter((i) => i.pedido_id === selectedPedido?.id);

  // Active room measurement state
  const [selectedItemId, setSelectedItemId] = useState<string>(orderItems[0]?.id || '');
  const selectedItem = orderItems.find((i) => i.id === selectedItemId) || orderItems[0];

  // Active dimension being edited: 'ancho' | 'alto'
  const [activeDimension, setActiveDimension] = useState<'ancho' | 'alto'>('ancho');
  const [tempAncho, setTempAncho] = useState<string>(
    selectedItem ? String(selectedItem.detalle_tecnico.ancho_mm) : '2400'
  );
  const [tempAlto, setTempAlto] = useState<string>(
    selectedItem ? String(selectedItem.detalle_tecnico.alto_mm) : '2200'
  );

  // Bluetooth Laser Distance Meter State (Bosch GLM / Leica Disto)
  const [bleConnected, setBleConnected] = useState<boolean>(false);
  const [bleDeviceName, setBleDeviceName] = useState<string | null>(null);
  const [lastBleReading, setLastBleReading] = useState<number | null>(null);
  const [isScanningBle, setIsScanningBle] = useState<boolean>(false);

  // Modals state
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
  const [isRescheduleModalOpen, setIsRescheduleModalOpen] = useState(false);
  const [isDejadoEnObraModalOpen, setIsDejadoEnObraModalOpen] = useState(false);
  const [isWhatsappModalOpen, setIsWhatsappModalOpen] = useState(false);
  const [isRemitoModalOpen, setIsRemitoModalOpen] = useState(false);
  const [isLaserPhotoModalOpen, setIsLaserPhotoModalOpen] = useState(false);
  const [isHojaTallerModalOpen, setIsHojaTallerModalOpen] = useState(false);
  const [isFaltanteModalOpen, setIsFaltanteModalOpen] = useState(false);
  const [isNuevoAmbienteModalOpen, setIsNuevoAmbienteModalOpen] = useState(false);
  const [isQrClienteModalOpen, setIsQrClienteModalOpen] = useState(false);
  const [isSimuladorModalOpen, setIsSimuladorModalOpen] = useState(false);
  const [isRutaModalOpen, setIsRutaModalOpen] = useState(false);
  const [isCobroQrModalOpen, setIsCobroQrModalOpen] = useState(false);
  // FSM Suite states
  const [isAuvoDeskOpen, setIsAuvoDeskOpen] = useState(false);
  const [isGeocercaOpen, setIsGeocercaOpen] = useState(false);
  const [isVehiculosOpen, setIsVehiculosOpen] = useState(false);
  const [isQuickFuelOpen, setIsQuickFuelOpen] = useState(false);
  const [isNpsOpen, setIsNpsOpen] = useState(false);
  const [isMuestrarioOpen, setIsMuestrarioOpen] = useState(false);
  const [isFsmHubOpen, setIsFsmHubOpen] = useState(false);
  const [isFieldInvoicingOpen, setIsFieldInvoicingOpen] = useState(false);
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
  const [whatsappTemplate, setWhatsappTemplate] = useState<TipoPlantillaWhatsApp>('recordatorio_relevamiento');
  const [rescheduleReason, setRescheduleReason] = useState('');
  const [isHighContrastSunMode, setIsHighContrastSunMode] = useState<boolean>(false);
  const [dejadoNotas, setDejadoNotas] = useState('');
  const [successToast, setSuccessToast] = useState<string | null>(null);
  const [tipoInstalacionVano, setTipoInstalacionVano] = useState<'fuera_vano' | 'dentro_vano'>('fuera_vano');
  const [initialLaserFotoId, setInitialLaserFotoId] = useState<string | undefined>(undefined);
  const [initialLaserItemId, setInitialLaserItemId] = useState<string | undefined>(undefined);

  // Gemini Vision AI Wall Analysis State
  const [isAnalyzingAiPhoto, setIsAnalyzingAiPhoto] = useState<boolean>(false);
  const [aiWallResult, setAiWallResult] = useState<GeminiVisionWallAnalysisResult | null>(null);
  const [aiAnalyzedPhotoUrl, setAiAnalyzedPhotoUrl] = useState<string | null>(null);
  const [isObstacleEditorOpen, setIsObstacleEditorOpen] = useState<boolean>(false);
  const aiFileInputRef = React.useRef<HTMLInputElement | null>(null);
  const aiCameraInputRef = React.useRef<HTMLInputElement | null>(null);

  // Sync temp values when selecting a different item
  useEffect(() => {
    if (selectedItem) {
      setTempAncho(String(selectedItem.detalle_tecnico.ancho_mm || 2000));
      setTempAlto(String(selectedItem.detalle_tecnico.alto_mm || 2200));
      setAiWallResult(null);
      setAiAnalyzedPhotoUrl(null);
    }
  }, [selectedItemId]);

  // Handle automatic wall photo measurement with Gemini Vision AI
  const handleProcessWallPhotoWithAI = async (fileOrUrl: File | string) => {
    if (!selectedItem || !selectedPedido) return;
    setIsAnalyzingAiPhoto(true);

    try {
      let base64String = '';
      if (typeof fileOrUrl === 'string') {
        base64String = fileOrUrl;
      } else {
        base64String = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(fileOrUrl);
        });
      }

      setAiAnalyzedPhotoUrl(base64String);

      // Call Gemini Vision AI server-side endpoint
      const result = await analyzeWallPhotoWithGeminiVision(base64String, {
        ambienteNombre: selectedItem.ambiente,
        productoSugerido: selectedItem.tipo_producto,
      });

      // Populate tempAncho and tempAlto from the AI-estimated dimensions JSON
      setTempAncho(String(result.ancho_mm));
      setTempAlto(String(result.alto_mm));
      setAiWallResult(result);

      // Attach photo to item in store
      werkosStore.addFotoToItem(selectedItem.id, base64String);

      // Save annotated laser measurement photo entry in store
      const newLaserFoto: FotoMedicionLaser = {
        id: `foto-ai-${Date.now()}`,
        pedido_id: selectedPedido.id,
        item_id: selectedItem.id,
        ambiente_nombre: selectedItem.ambiente,
        imagen_url: base64String,
        origen: 'ia_medidor',
        cotas: [
          {
            id: `cota-ai-w-${Date.now()}`,
            tipo: 'ancho_vano',
            valor_mm: result.ancho_mm,
            posX: 50,
            posY: 35,
            etiqueta: `Vano Ancho (${result.ancho_mm}mm)`,
          },
          {
            id: `cota-ai-h-${Date.now()}`,
            tipo: 'alto_vano',
            valor_mm: result.alto_mm,
            posX: 22,
            posY: 50,
            etiqueta: `Vano Alto (${result.alto_mm}mm)`,
          },
        ],
        notas: `Detectado por Gemini Vision AI: ${result.tipo_abertura_detectada} en ${result.tipo_ambiente_detectado}. Mocheta Izq: ${result.distancia_izquierda_mocheta_mm || 0}mm, Mocheta Der: ${result.distancia_derecha_mocheta_mm || 0}mm.`,
        creado_at: new Date().toISOString(),
      };
      werkosStore.saveFotoMedicionLaser(selectedPedido.id, newLaserFoto);

      triggerLaserHapticFeedback();
      setSuccessToast(`✨ Gemini Vision AI: Vano ${result.ancho_mm} × ${result.alto_mm} mm aplicado a Ancho y Alto`);
      setTimeout(() => setSuccessToast(null), 4500);
    } catch (err: any) {
      console.error('Error analizando fotografía con Gemini Vision:', err);
      setSuccessToast(`⚠️ Error al procesar imagen: ${err.message || 'Intente nuevamente'}`);
      setTimeout(() => setSuccessToast(null), 4000);
    } finally {
      setIsAnalyzingAiPhoto(false);
      if (aiFileInputRef.current) aiFileInputRef.current.value = '';
      if (aiCameraInputRef.current) aiCameraInputRef.current.value = '';
    }
  };

  // Apply recommended margin to width or height
  const handleApplyRecommendedMargin = (dimension: 'ancho' | 'alto', margenMm: number) => {
    if (dimension === 'ancho') {
      const current = parseInt(tempAncho, 10) || 0;
      const nuevo = Math.max(100, current + margenMm);
      setTempAncho(String(nuevo));
      showToast(`📐 Margen ${margenMm > 0 ? `+${margenMm}` : margenMm}mm aplicado al Ancho (${nuevo}mm)`);
    } else {
      const current = parseInt(tempAlto, 10) || 0;
      const nuevo = Math.max(100, current + margenMm);
      setTempAlto(String(nuevo));
      showToast(`📐 Margen ${margenMm > 0 ? `+${margenMm}` : margenMm}mm aplicado al Alto (${nuevo}mm)`);
    }
  };

  // Connect real Web Bluetooth or toggle simulator
  const connectBluetoothLaser = async () => {
    setIsScanningBle(true);
    try {
      if (typeof navigator !== 'undefined' && 'bluetooth' in navigator) {
        const device = await (navigator as any).bluetooth.requestDevice({
          filters: [
            { namePrefix: 'GLM' },
            { namePrefix: 'BOSCH' },
            { namePrefix: 'DISTO' },
            { services: ['0000180d-0000-1000-8000-00805f9b34fb'] },
          ],
          optionalServices: ['generic_access', 'battery_service'],
        });

        setBleConnected(true);
        setBleDeviceName(device.name || 'Bosch GLM 50 C');
        setIsScanningBle(false);

        device.addEventListener('gattserverdisconnected', () => {
          setBleConnected(false);
          setBleDeviceName(null);
        });
      } else {
        simulateBleConnection();
      }
    } catch (err) {
      console.warn('Bluetooth connection dismissed, activating hardware simulator:', err);
      simulateBleConnection();
    }
  };

  const simulateBleConnection = () => {
    setTimeout(() => {
      setBleConnected(true);
      setBleDeviceName('Bosch GLM 50 C (BLE)');
      setIsScanningBle(false);
      triggerSimulatedLaserShot(2650);
    }, 500);
  };

  const triggerSimulatedLaserShot = (mmValue?: number) => {
    const reading = mmValue || Math.floor(1800 + Math.random() * 1600);
    setLastBleReading(reading);

    // Feedback háptico y acústico en Android y Navegador
    triggerLaserHapticFeedback();

    if (activeDimension === 'ancho') {
      setTempAncho(String(reading));
      setActiveDimension('alto');
    } else {
      setTempAlto(String(reading));
    }

    showToast(`🎯 Medición Láser Recibida: ${reading} mm`);
  };

  const handleKeypadPress = (val: string) => {
    if (activeDimension === 'ancho') {
      if (tempAncho === '0' || tempAncho.length >= 5) {
        setTempAncho(val);
      } else {
        setTempAncho((prev) => prev + val);
      }
    } else {
      if (tempAlto === '0' || tempAlto.length >= 5) {
        setTempAlto(val);
      } else {
        setTempAlto((prev) => prev + val);
      }
    }
  };

  const handleKeypadDelete = () => {
    if (activeDimension === 'ancho') {
      setTempAncho((prev) => (prev.length > 1 ? prev.slice(0, -1) : '0'));
    } else {
      setTempAlto((prev) => (prev.length > 1 ? prev.slice(0, -1) : '0'));
    }
  };

  const handleKeypadPreset = (offsetMm: number) => {
    if (activeDimension === 'ancho') {
      const current = parseInt(tempAncho, 10) || 0;
      setTempAncho(String(Math.max(100, current + offsetMm)));
    } else {
      const current = parseInt(tempAlto, 10) || 0;
      setTempAlto(String(Math.max(100, current + offsetMm)));
    }
  };

  const handleSaveItemMeasurement = () => {
    if (!selectedItem) return;

    const ancho = parseInt(tempAncho, 10) || 2000;
    const alto = parseInt(tempAlto, 10) || 2000;

    selectedItem.detalle_tecnico.ancho_mm = ancho;
    selectedItem.detalle_tecnico.alto_mm = alto;
    selectedItem.estado_item = 'listo';

    const calc = calculateCortinaPrice(
      ancho,
      alto,
      selectedItem.tipo_producto,
      selectedItem.detalle_tecnico.tela_sku,
      selectedItem.detalle_tecnico.sistema_mando,
      selectedItem.detalle_tecnico.tipo_confeccion
    );
    selectedItem.subtotal_item = calc.subtotal_item;

    werkosStore.logAudit(
      selectedItem.pedido_id,
      activeOperario?.nombre ?? 'Carlos "Carlitos" Méndez',
      'MEDICION_CONFIRMADA_CAMPO',
      `Ambiente: ${selectedItem.ambiente} -> Ancho: ${ancho}mm x Alto: ${alto}mm. Subtotal: $${calc.subtotal_item.toLocaleString('es-AR')}`
    );

    showToast(`✅ Medidas guardadas para ${selectedItem.ambiente}`);
  };

  const handleConfirmReschedule = () => {
    if (!selectedPedido) return;
    werkosStore.reprogramarPedidoPorFaltaDeTiempo(
      selectedPedido.id,
      rescheduleReason || 'Falta de tiempo en hoja de ruta / Tránsito demorado'
    );
    setIsRescheduleModalOpen(false);
    setRescheduleReason('');
    showToast('📅 Visita reprogramada automáticamente a 48hs');
  };

  const handleConfirmDejadoEnObra = () => {
    if (!selectedItem) return;
    werkosStore.marcarItemDejadoEnObra(
      selectedItem.id,
      dejadoNotas || 'Instalación incompleta dejada en custodia del cliente'
    );
    setIsDejadoEnObraModalOpen(false);
    setDejadoNotas('');
    showToast('🟡 Registrado: Cortina dejada en obra');
  };

  const handleSaveVoiceIncident = (
    motivo: string,
    duracionSegundos: number,
    audioBase64?: string
  ) => {
    if (!selectedPedido) return;
    werkosStore.addIncidenciaAudio(
      selectedPedido.id,
      motivo,
      duracionSegundos,
      audioBase64,
      selectedItem?.id
    );
    showToast('🎙️ Nota de voz de incidencia guardada');
  };

  const showToast = (msg: string) => {
    setSuccessToast(msg);
    setTimeout(() => setSuccessToast(null), 4000);
  };

  return (
    <div className={`max-w-xl mx-auto space-y-4 pb-12 transition-all duration-300 ${isHighContrastSunMode ? 'bg-black text-amber-300 p-3 rounded-2xl ring-4 ring-amber-400 font-mono shadow-2xl' : ''}`}>
      {/* Barra de Estado Offline & Sincronización en Obra */}
      <OfflineSyncBar />

      {/* WerkOS v1.8: Strict Installer Simplified Mode Header */}
      {isStrictlyInstaller && (
        <div className="bg-emerald-700 text-white p-3.5 rounded-xl shadow-xs flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-800/80 border border-emerald-400/40 flex items-center justify-center shrink-0">
              <Smartphone className="w-4 h-4 text-emerald-100" />
            </div>
            <div>
              <span className="font-black block text-white text-xs">
                Mi Ruta y Obras de Hoy • Modo Instalador
              </span>
              <span className="text-[11px] text-emerald-100 font-medium">
                Acceso operativo para instalación, hojas de ruta y remitos. Navegación ERP simplificada.
              </span>
            </div>
          </div>
          <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-emerald-900 text-emerald-200 border border-emerald-600/50 shrink-0">
            Instalador
          </span>
        </div>
      )}

      {/* Toast Notification */}
      {successToast && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white px-4 py-2 rounded-lg border border-slate-700 shadow-xl text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{successToast}</span>
        </div>
      )}

      {/* Field Top Card */}
      <div className={`${isHighContrastSunMode ? 'bg-zinc-950 border-2 border-amber-400 text-amber-300 shadow-none' : 'bg-white border border-slate-200 shadow-xs'} p-4 rounded-xl space-y-3`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-lg ${isHighContrastSunMode ? 'bg-amber-400 text-black font-black' : 'bg-emerald-50 border border-emerald-200 text-emerald-600'} flex items-center justify-center`}>
              <Smartphone className="w-4 h-4" />
            </div>
            <div>
              <div className={`text-xs font-bold ${isHighContrastSunMode ? 'text-amber-300' : 'text-slate-800'}`}>
                App de Campo • Medidor / Instalador
              </div>
              <div className={`text-[11px] ${isHighContrastSunMode ? 'text-amber-400/80' : 'text-slate-500'}`}>
                Operario: {activeOperario?.nombre || 'Carlos Méndez'}
              </div>
            </div>
          </div>

          {/* Bluetooth Laser & Push Status Indicators & High-Contrast Mode Button */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIsHighContrastSunMode(!isHighContrastSunMode)}
              className={`flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-bold border transition-colors cursor-pointer ${
                isHighContrastSunMode
                  ? 'bg-amber-400 text-black border-amber-300 shadow-md'
                  : 'bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-300'
              }`}
              title="Modo Alto Contraste para trabajar bajo luz solar directa en exteriores"
            >
              {isHighContrastSunMode ? (
                <>
                  <Sun className="w-3.5 h-3.5 fill-black" />
                  <span>MODO SOL</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-600" />
                  <span>Modo Sol</span>
                </>
              )}
            </button>

            <span
              className={`hidden sm:flex items-center gap-1 px-2 py-0.5 rounded-full ${isHighContrastSunMode ? 'bg-zinc-900 text-amber-300 border border-amber-400' : 'bg-indigo-50 text-indigo-700 border border-indigo-200'} text-[10px] font-bold`}
              title="Dispositivo conectado al servicio Push FCM para recibir avisos de obras"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>FCM Push</span>
            </span>

            {bleConnected ? (
              <div className={`flex items-center gap-1 px-2.5 py-1 rounded-full ${isHighContrastSunMode ? 'bg-emerald-950 text-emerald-300 border border-emerald-400' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'} text-[11px] font-semibold`}>
                <BluetoothConnected className="w-3.5 h-3.5" />
                <span>{bleDeviceName?.split(' ')[0]}</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={connectBluetoothLaser}
                disabled={isScanningBle}
                className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-semibold shadow-xs transition-colors cursor-pointer"
              >
                {isScanningBle ? (
                  <>
                    <BluetoothSearching className="w-3.5 h-3.5 animate-spin" />
                    <span>Buscando...</span>
                  </>
                ) : (
                  <>
                    <Bluetooth className="w-3.5 h-3.5" />
                    <span>Conectar Láser</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Selector de Obra / Hoja de Ruta */}
        <div>
          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
            Seleccionar Obra en Ruta:
          </label>
          <div className="relative">
            <select
              value={selectedPedido?.id || ''}
              onChange={(e) => setSelectedPedidoId(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-900 appearance-none focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-semibold"
            >
              {activeOrders.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.numero_orden} • {p.cliente?.nombre} ({p.localidad_obra || p.direccion_obra.split(',')[0]})
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-2.5 pointer-events-none" />
          </div>
        </div>

        {/* Info Card de la Obra Seleccionada */}
        {selectedPedido && (
          <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-2 text-xs">
            <div className="flex items-start justify-between">
              <div>
                <span className="font-bold text-slate-900 text-sm">
                  {selectedPedido.cliente?.nombre}
                </span>
                <div className="flex items-center gap-1 text-slate-500 text-[11px] mt-0.5">
                  <MapPin className="w-3 h-3 text-rose-500" />
                  <span>{selectedPedido.direccion_obra}</span>
                </div>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-indigo-100 text-indigo-700">
                  {selectedPedido.estado_logistico.replace('_', ' ')}
                </span>
                <SemaforoDemoraBadge pedidoId={selectedPedido.id} compact />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-1">
              <a
                href={`tel:${selectedPedido.cliente?.telefono}`}
                className="flex items-center justify-center gap-1 py-1.5 rounded-md bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition-colors"
              >
                <Phone className="w-3 h-3 text-emerald-600" />
                <span>Llamar</span>
              </a>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  selectedPedido.direccion_obra
                )}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-1 py-1.5 rounded-md bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold border border-indigo-200 transition-colors"
              >
                <Navigation className="w-3 h-3" />
                <span>GPS</span>
              </a>
              <button
                type="button"
                onClick={() => {
                  setWhatsappTemplate(
                    selectedPedido.estado_logistico === 'listo_deposito'
                      ? 'aviso_listo_deposito'
                      : selectedPedido.estado_logistico === 'relevamiento_pendiente'
                      ? 'recordatorio_relevamiento'
                      : 'confirmacion_instalacion'
                  );
                  setIsWhatsappModalOpen(true);
                }}
                className="flex items-center justify-center gap-1 py-1.5 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-200 transition-colors cursor-pointer"
              >
                <MessageSquare className="w-3 h-3 text-emerald-600" />
                <span>WhatsApp</span>
              </button>
              <button
                type="button"
                onClick={() => setIsLaserPhotoModalOpen(true)}
                className="flex items-center justify-center gap-1 py-1.5 rounded-md bg-sky-50 hover:bg-sky-100 text-sky-800 text-xs font-bold border border-sky-200 transition-colors cursor-pointer"
              >
                <Camera className="w-3 h-3 text-sky-600" />
                <span>Fotos Láser</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5 pt-0.5">
              <button
                type="button"
                onClick={() => setIsRemitoModalOpen(true)}
                className="flex items-center justify-center gap-1 py-1.5 rounded-md bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
              >
                <FileCheck className="w-3 h-3" />
                <span>Remito & Firma</span>
              </button>
              <button
                type="button"
                onClick={() => setIsHojaTallerModalOpen(true)}
                className="flex items-center justify-center gap-1 py-1.5 rounded-md bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-bold border border-amber-200 transition-colors cursor-pointer"
              >
                <Scissors className="w-3 h-3 text-amber-700" />
                <span>Hoja Taller</span>
              </button>
            </div>

            {/* Smart Addons: Simulador, Cobro QR, QR Cliente, Ruta */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-0.5 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setIsSimuladorModalOpen(true)}
                className="flex items-center justify-center gap-1 py-1.5 rounded-md bg-purple-50 hover:bg-purple-100 text-purple-900 text-[11px] font-bold border border-purple-200 transition-colors cursor-pointer"
              >
                <Sparkles className="w-3 h-3 text-purple-600" />
                <span>Simulador</span>
              </button>
              <button
                type="button"
                onClick={() => setIsCobroQrModalOpen(true)}
                className="flex items-center justify-center gap-1 py-1.5 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-[11px] font-bold border border-emerald-200 transition-colors cursor-pointer"
              >
                <Calculator className="w-3 h-3 text-emerald-600" />
                <span>Cobro QR</span>
              </button>
              <button
                type="button"
                onClick={() => setIsQrClienteModalOpen(true)}
                className="flex items-center justify-center gap-1 py-1.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-bold border border-slate-300 transition-colors cursor-pointer"
              >
                <PackageCheck className="w-3 h-3 text-slate-700" />
                <span>QR Remito</span>
              </button>
              <button
                type="button"
                onClick={() => setIsRutaModalOpen(true)}
                className="flex items-center justify-center gap-1 py-1.5 rounded-md bg-blue-50 hover:bg-blue-100 text-blue-900 text-[11px] font-bold border border-blue-200 transition-colors cursor-pointer"
              >
                <Navigation className="w-3 h-3 text-blue-600" />
                <span>Ruta Obra</span>
              </button>
            </div>

            {/* FSM Field Service Suite: Geocerca, QR Auvo Desk, Muestrario, Flota & NPS */}
            <div className="pt-2 border-t border-slate-200">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> FSM Field Service Suite:
                </span>
                <button
                  type="button"
                  onClick={() => setIsFsmHubOpen(true)}
                  className="text-[10px] font-bold text-indigo-600 hover:text-indigo-800 hover:underline"
                >
                  Ver Centro FSM →
                </button>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-7 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    if (!werkosStore.hasModule('facturacion_campo')) {
                      setIsUpgradeModalOpen(true);
                    } else {
                      setIsFieldInvoicingOpen(true);
                    }
                  }}
                  className="flex items-center justify-center gap-1 py-1.5 px-2 rounded-md bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold shadow-xs transition-colors cursor-pointer"
                  title="Emitir Comprobante de Cobro / Seña y Compartir por WhatsApp (Plan Premium)"
                >
                  <Receipt className="w-3 h-3" />
                  <span>Cobrar / Seña</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsGeocercaOpen(true)}
                  className="flex items-center justify-center gap-1 py-1.5 px-2 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold shadow-xs transition-colors cursor-pointer"
                >
                  <MapPin className="w-3 h-3" />
                  <span>Check-in GPS</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsQuickFuelOpen(true)}
                  className="flex items-center justify-center gap-1 py-1.5 px-2 rounded-md bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-bold shadow-xs transition-colors cursor-pointer"
                  title="Rendición Express de Combustible (10s Flow con Foto & Anti-fraude GPS)"
                >
                  <Fuel className="w-3 h-3" />
                  <span>Rendir Nafta</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsAuvoDeskOpen(true)}
                  className="flex items-center justify-center gap-1 py-1.5 px-2 rounded-md bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold shadow-xs transition-colors cursor-pointer"
                >
                  <QrCode className="w-3 h-3" />
                  <span>QR Producto</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsMuestrarioOpen(true)}
                  className="flex items-center justify-center gap-1 py-1.5 px-2 rounded-md bg-purple-50 hover:bg-purple-100 text-purple-900 text-[11px] font-bold border border-purple-200 transition-colors cursor-pointer"
                >
                  <Layers className="w-3 h-3 text-purple-700" />
                  <span>Muestrario</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsVehiculosOpen(true)}
                  className="flex items-center justify-center gap-1 py-1.5 px-2 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-900 text-[11px] font-bold border border-slate-300 transition-colors cursor-pointer"
                >
                  <Truck className="w-3 h-3 text-slate-700" />
                  <span>Flota & Km</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsNpsOpen(true)}
                  className="flex items-center justify-center gap-1 py-1.5 px-2 rounded-md bg-rose-50 hover:bg-rose-100 text-rose-900 text-[11px] font-bold border border-rose-200 transition-colors cursor-pointer"
                >
                  <Star className="w-3 h-3 text-rose-700 fill-rose-700" />
                  <span>NPS Obra</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* DUAL DATA INPUT: CALCULADORA TÁCTIL + ENTRADA LÁSER BLUETOOTH */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs space-y-4">
        {/* Selector de Ambientes del Pedido con Botón + para agregar nueva medida / ambiente */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Ambientes a Medir:
              </span>
              <span className="text-[11px] text-slate-500">
                {orderItems.length} items registrados
              </span>
            </div>

            {/* BOTÓN + PARA AGREGAR NUEVA MEDIDA O AMBIENTE */}
            <button
              type="button"
              onClick={() => setIsNuevoAmbienteModalOpen(true)}
              className="px-2 py-1 rounded-lg text-xs font-bold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 flex items-center gap-1 transition-all cursor-pointer shadow-2xs"
              title="Agregar otra medida al ambiente o un nuevo ambiente"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ Medida / Ambiente</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {orderItems.map((item) => {
              const isSelected = item.id === selectedItem?.id;
              const fotosCount = (item.fotos_ambiente?.length || 0) + (
                (selectedPedido?.fotos_medicion_laser || []).filter(
                  (f) => f.item_id === item.id || (f.ambiente_nombre && item.ambiente && f.ambiente_nombre.toLowerCase().trim() === item.ambiente.toLowerCase().trim())
                ).length
              );

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedItemId(item.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-600 text-white shadow-xs ring-2 ring-indigo-300 ring-offset-1'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <span>{item.ambiente}</span>
                    {fotosCount > 0 && (
                      <span className={`flex items-center gap-0.5 text-[9px] px-1 py-0.2 rounded font-bold ${
                        isSelected ? 'bg-indigo-800 text-indigo-100' : 'bg-sky-100 text-sky-800'
                      }`}>
                        <Camera className="w-2.5 h-2.5" />
                        <span>{fotosCount}</span>
                      </span>
                    )}
                    <span
                      className={`w-2 h-2 rounded-full ${
                        item.estado_item === 'listo'
                          ? 'bg-emerald-400'
                          : item.estado_item === 'dejado_en_obra'
                          ? 'bg-amber-400'
                          : 'bg-slate-300'
                      }`}
                    />
                  </div>
                </button>
              );
            })}

            {/* Quick + Chip in Carousel */}
            <button
              type="button"
              onClick={() => setIsNuevoAmbienteModalOpen(true)}
              className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-white text-indigo-600 hover:bg-indigo-50 border border-dashed border-indigo-300 flex items-center gap-1 whitespace-nowrap shrink-0 transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ Nuevo</span>
            </button>
          </div>
        </div>

        {/* Display de Medidas (Ancho / Alto mm) */}
        {selectedItem && (() => {
          const marginDetails = getRecommendedMargin(
            selectedItem.tipo_producto,
            tipoInstalacionVano,
            parseInt(tempAncho, 10) || 0,
            parseInt(tempAlto, 10) || 0
          );

          return (
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-slate-800">
                    {selectedItem.ambiente} • {selectedItem.tipo_producto.toUpperCase()}
                  </span>
                  {((selectedItem.fotos_ambiente?.length || 0) > 0) && (
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-sky-100 text-sky-800 font-bold flex items-center gap-0.5">
                      <Camera className="w-3 h-3" />
                      <span>{selectedItem.fotos_ambiente?.length} fotos</span>
                    </span>
                  )}
                </div>
                <span className="text-[11px] text-slate-500 truncate max-w-[140px]">
                  {selectedItem.detalle_tecnico.tela_sku}
                </span>
              </div>

              {/* Selector de Colocación (Fuera de Vano vs Dentro de Vano) */}
              <div className="flex items-center justify-between p-2 bg-white rounded-lg border border-slate-200 text-xs shadow-2xs">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                  <span>Tipo de Colocación:</span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setTipoInstalacionVano('fuera_vano')}
                    className={`px-2 py-1 rounded-md text-[10px] font-bold transition-all cursor-pointer ${
                      tipoInstalacionVano === 'fuera_vano'
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    Fuera de Vano (+ Cruce)
                  </button>
                  <button
                    type="button"
                    onClick={() => setTipoInstalacionVano('dentro_vano')}
                    className={`px-2 py-1 rounded-md text-[10px] font-bold transition-all cursor-pointer ${
                      tipoInstalacionVano === 'dentro_vano'
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    Dentro de Vano (- Holgura)
                  </button>
                </div>
              </div>

              {/* BARRA MÁGICA: MEDICIÓN AUTOMÁTICA DE PARED CON GEMINI VISION AI */}
              <div className="p-3 rounded-xl bg-gradient-to-r from-purple-900/90 via-indigo-900/90 to-slate-900 text-white shadow-md space-y-2 border border-purple-500/30">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
                    <span className="font-extrabold text-xs tracking-tight text-white">
                      Medición Mágica con Foto (Gemini Vision AI)
                    </span>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-200 border border-purple-400/30">
                    Auto Ancho & Alto
                  </span>
                </div>

                <p className="text-[11px] text-purple-100/90 leading-snug">
                  Toma una foto de la pared y abertura. Gemini AI identifica bordes del vano, mochetas y pobla automáticamente los campos de <strong>Ancho</strong> y <strong>Alto</strong>.
                </p>

                {/* Input Files ocultos */}
                <input
                  type="file"
                  ref={aiCameraInputRef}
                  accept="image/*"
                  capture="environment"
                  onChange={(e) => {
                    if (e.target.files?.[0]) handleProcessWallPhotoWithAI(e.target.files[0]);
                  }}
                  className="hidden"
                />
                <input
                  type="file"
                  ref={aiFileInputRef}
                  accept="image/*"
                  onChange={(e) => {
                    if (e.target.files?.[0]) handleProcessWallPhotoWithAI(e.target.files[0]);
                  }}
                  className="hidden"
                />

                {/* Botones de Acción AI */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => aiCameraInputRef.current?.click()}
                    disabled={isAnalyzingAiPhoto}
                    className="flex-1 min-w-[110px] py-2 px-2.5 rounded-lg bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer disabled:opacity-60"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>{isAnalyzingAiPhoto ? 'Procesando...' : 'Tomar Foto'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => aiFileInputRef.current?.click()}
                    disabled={isAnalyzingAiPhoto}
                    className="py-2 px-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white font-semibold text-xs flex items-center justify-center gap-1.5 border border-white/10 active:scale-95 transition-all cursor-pointer disabled:opacity-60"
                  >
                    <Upload className="w-3.5 h-3.5 text-purple-200" />
                    <span>Subir</span>
                  </button>

                  {/* Fotos de Muestra para Prueba Rápida */}
                  <div className="flex items-center gap-1">
                    {[
                      {
                        title: 'Living',
                        url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80',
                      },
                      {
                        title: 'Dormitorio',
                        url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80',
                      },
                      {
                        title: 'Cocina',
                        url: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=800&q=80',
                      },
                    ].map((sample) => (
                      <button
                        key={sample.title}
                        type="button"
                        onClick={() => handleProcessWallPhotoWithAI(sample.url)}
                        disabled={isAnalyzingAiPhoto}
                        className="py-1.5 px-2 rounded-md bg-purple-950/60 hover:bg-purple-900 border border-purple-400/30 text-[10px] font-bold text-purple-200 hover:text-white transition-colors cursor-pointer disabled:opacity-50"
                        title={`Probar análisis AI con muestra de ${sample.title}`}
                      >
                        {sample.title}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Banner de Carga en Progreso */}
                {isAnalyzingAiPhoto && (
                  <div className="p-2.5 rounded-lg bg-purple-950/80 border border-purple-400/40 flex items-center gap-2.5 text-xs animate-pulse">
                    <Sparkles className="w-4 h-4 text-amber-300 animate-spin shrink-0" />
                    <div className="flex-1">
                      <span className="font-bold text-white block">Analizando vano y pared con Gemini Vision AI...</span>
                      <span className="text-[10px] text-purple-200">
                        Identificando bordes de marcos de abertura, dintel, antepecho y mochetas laterales...
                      </span>
                    </div>
                  </div>
                )}

                {/* Card de Resultados AI Detectados */}
                {aiWallResult && (
                  <div className="p-2.5 rounded-lg bg-slate-950/90 border border-purple-500/40 text-xs space-y-2">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
                      <div className="flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="font-bold text-white text-[11px]">
                          {aiWallResult.tipo_abertura_detectada} ({aiWallResult.tipo_ambiente_detectado})
                        </span>
                      </div>
                      <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/80 px-1.5 py-0.5 rounded border border-emerald-500/30">
                        {Math.round(aiWallResult.confianza * 100)}% Confianza
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[10px]">
                      <div className="bg-slate-900/90 p-1.5 rounded border border-slate-800">
                        <span className="text-slate-400 block">Vano Detectado (Poblado):</span>
                        <span className="font-mono font-black text-amber-300 text-xs">
                          {aiWallResult.ancho_mm} mm × {aiWallResult.alto_mm} mm
                        </span>
                      </div>
                      <div className="bg-slate-900/90 p-1.5 rounded border border-slate-800">
                        <span className="text-slate-400 block">Mochetas a Pared:</span>
                        <span className="text-slate-200">
                          Izq: <strong>{aiWallResult.distancia_izquierda_mocheta_mm || 0}mm</strong> | Der: <strong>{aiWallResult.distancia_derecha_mocheta_mm || 0}mm</strong>
                        </span>
                      </div>
                    </div>

                    {(aiWallResult.distancia_techo_dintel_mm || aiWallResult.distancia_piso_antepecho_mm) && (
                      <div className="flex items-center justify-between text-[9.5px] text-slate-300 px-1">
                        <span>Dintel a Techo: <strong>{aiWallResult.distancia_techo_dintel_mm || 0}mm</strong></span>
                        <span>Antepecho a Piso: <strong>{aiWallResult.distancia_piso_antepecho_mm || 0}mm</strong></span>
                        {aiWallResult.ancho_pared_total_mm && (
                          <span>Pared Total: <strong>{aiWallResult.ancho_pared_total_mm}mm</strong></span>
                        )}
                      </div>
                    )}

                    {aiWallResult.observaciones_obstaculos && aiWallResult.observaciones_obstaculos.length > 0 && (
                      <div className="text-[9.5px] text-amber-300/90 bg-amber-950/30 p-1 rounded border border-amber-500/20">
                        ⚠️ Obstáculos: {aiWallResult.observaciones_obstaculos.join(', ')}
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-1 border-t border-slate-800 text-[10px]">
                      <span className="text-emerald-300 font-semibold">
                        ✓ Valores transferidos a campos Ancho y Alto
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setIsObstacleEditorOpen(true)}
                          className="text-amber-300 hover:text-white font-bold flex items-center gap-1 underline decoration-amber-400 cursor-pointer bg-amber-950/40 hover:bg-amber-900/60 px-2 py-0.5 rounded border border-amber-500/30 transition-colors"
                        >
                          <PenTool className="w-3 h-3" />
                          <span>Anotar detalles</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsLaserPhotoModalOpen(true)}
                          className="text-purple-300 hover:text-white font-bold flex items-center gap-1 underline decoration-purple-400 cursor-pointer"
                        >
                          <Maximize2 className="w-3 h-3" />
                          <span>Ver foto y cotas</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                {/* Box Ancho */}
                <div className="flex flex-col gap-1.5">
                  <button
                    type="button"
                    onClick={() => setActiveDimension('ancho')}
                    className={`p-3 rounded-lg border text-left transition-all cursor-pointer ${
                      activeDimension === 'ancho'
                        ? 'border-indigo-600 bg-indigo-50/70 ring-1 ring-indigo-600'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] text-slate-500 font-bold uppercase">
                      <span>Ancho (mm)</span>
                      <Ruler className="w-3.5 h-3.5 text-indigo-600" />
                    </div>
                    <div className="text-2xl font-mono font-bold text-slate-900 tracking-tight mt-1">
                      {tempAncho} <span className="text-xs text-slate-400 font-normal">mm</span>
                    </div>
                    <div className="text-[10px] text-slate-500 font-medium">
                      = {(parseInt(tempAncho, 10) / 1000).toFixed(2)} mts
                    </div>
                  </button>

                  {/* Indicador de Margen Recomendado Ancho */}
                  <div className="p-2 rounded-lg bg-indigo-50/80 border border-indigo-200/80 flex flex-col gap-1 shadow-2xs">
                    <div className="flex items-center justify-between gap-1">
                      <div className="flex items-center gap-1 min-w-0">
                        <Calculator className="w-3 h-3 text-indigo-600 shrink-0" />
                        <span className="text-[10px] font-bold text-indigo-900 truncate">
                          Margen {marginDetails.etiquetaProducto}:
                        </span>
                      </div>
                      <span className={`text-[10px] font-extrabold px-1.5 py-0.2 rounded shrink-0 ${
                        marginDetails.margenAncho >= 0 ? 'bg-indigo-100 text-indigo-800' : 'bg-amber-100 text-amber-900'
                      }`}>
                        {marginDetails.margenAncho > 0 ? `+${marginDetails.margenAncho}` : marginDetails.margenAncho} mm
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[9px] text-slate-600 pt-0.5 border-t border-indigo-100">
                      <span>Vano: <strong>{tempAncho}</strong></span>
                      <ArrowRight className="w-2.5 h-2.5 text-indigo-400" />
                      <span className="text-indigo-900 font-bold">Final: {marginDetails.anchoCalculado}mm</span>
                    </div>

                    <p className="text-[8.5px] text-slate-500 leading-tight">
                      {marginDetails.motivoAncho}
                    </p>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleApplyRecommendedMargin('ancho', marginDetails.margenAncho);
                      }}
                      className="mt-0.5 w-full py-1 rounded text-[9.5px] font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-2xs transition-colors cursor-pointer flex items-center justify-center gap-1"
                    >
                      <span>Aplicar {marginDetails.margenAncho > 0 ? `+${marginDetails.margenAncho}` : marginDetails.margenAncho} mm</span>
                    </button>
                  </div>
                </div>

                {/* Box Alto */}
                <div className="flex flex-col gap-1.5">
                  <button
                    type="button"
                    onClick={() => setActiveDimension('alto')}
                    className={`p-3 rounded-lg border text-left transition-all cursor-pointer ${
                      activeDimension === 'alto'
                        ? 'border-emerald-600 bg-emerald-50/70 ring-1 ring-emerald-600'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] text-slate-500 font-bold uppercase">
                      <span>Alto (mm)</span>
                      <Ruler className="w-3.5 h-3.5 text-emerald-600" />
                    </div>
                    <div className="text-2xl font-mono font-bold text-slate-900 tracking-tight mt-1">
                      {tempAlto} <span className="text-xs text-slate-400 font-normal">mm</span>
                    </div>
                    <div className="text-[10px] text-slate-500 font-medium">
                      = {(parseInt(tempAlto, 10) / 1000).toFixed(2)} mts
                    </div>
                  </button>

                  {/* Indicador de Margen Recomendado Alto */}
                  <div className="p-2 rounded-lg bg-emerald-50/80 border border-emerald-200/80 flex flex-col gap-1 shadow-2xs">
                    <div className="flex items-center justify-between gap-1">
                      <div className="flex items-center gap-1 min-w-0">
                        <Calculator className="w-3 h-3 text-emerald-600 shrink-0" />
                        <span className="text-[10px] font-bold text-emerald-900 truncate">
                          Margen {marginDetails.etiquetaProducto}:
                        </span>
                      </div>
                      <span className={`text-[10px] font-extrabold px-1.5 py-0.2 rounded shrink-0 ${
                        marginDetails.margenAlto >= 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-900'
                      }`}>
                        {marginDetails.margenAlto > 0 ? `+${marginDetails.margenAlto}` : marginDetails.margenAlto} mm
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[9px] text-slate-600 pt-0.5 border-t border-emerald-100">
                      <span>Vano: <strong>{tempAlto}</strong></span>
                      <ArrowRight className="w-2.5 h-2.5 text-emerald-400" />
                      <span className="text-emerald-900 font-bold">Final: {marginDetails.altoCalculado}mm</span>
                    </div>

                    <p className="text-[8.5px] text-slate-500 leading-tight">
                      {marginDetails.motivoAlto}
                    </p>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleApplyRecommendedMargin('alto', marginDetails.margenAlto);
                      }}
                      className="mt-0.5 w-full py-1 rounded text-[9.5px] font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-2xs transition-colors cursor-pointer flex items-center justify-center gap-1"
                    >
                      <span>Aplicar {marginDetails.margenAlto > 0 ? `+${marginDetails.margenAlto}` : marginDetails.margenAlto} mm</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Quick Offset Presets */}
              <div className="flex items-center gap-1.5 pt-1 border-t border-slate-200/80">
                <span className="text-[10px] font-bold text-slate-500 uppercase">
                  Ajuste Fino:
                </span>
                {[-100, -50, +50, +100, +150].map((offset) => (
                  <button
                    key={offset}
                    type="button"
                    onClick={() => handleKeypadPreset(offset)}
                    className="px-2 py-0.5 rounded text-[11px] font-semibold bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 cursor-pointer"
                  >
                    {offset > 0 ? `+${offset}` : offset}
                  </button>
                ))}

                {bleConnected && (
                  <button
                    type="button"
                    onClick={() => triggerSimulatedLaserShot()}
                    className="ml-auto px-2.5 py-0.5 rounded text-[11px] font-bold bg-emerald-600 text-white flex items-center gap-1 cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>Disparo</span>
                  </button>
                )}
              </div>
            </div>
          );
        })()}

        {/* COMPONENTE DEDICADO: FOTOS DEL AMBIENTE ACTIVO */}
        {selectedPedido && selectedItem && (
          <AmbienteFotosGallery
            pedido={selectedPedido}
            item={selectedItem}
            onOpenLaserPhotoModal={(fotoId, itemId) => {
              setInitialLaserFotoId(fotoId);
              setInitialLaserItemId(itemId || selectedItem.id);
              setIsLaserPhotoModalOpen(true);
            }}
            onToast={(msg) => {
              setSuccessToast(msg);
              setTimeout(() => setSuccessToast(null), 3000);
            }}
          />
        )}

        {/* Teclado Calculadora Táctil */}
        <div className="space-y-2">
          <div className="grid grid-cols-3 gap-2">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
              <button
                key={digit}
                type="button"
                onClick={() => handleKeypadPress(digit)}
                className="h-11 rounded-lg bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-900 font-bold text-lg transition-transform flex items-center justify-center cursor-pointer shadow-2xs"
              >
                {digit}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                if (activeDimension === 'ancho') setTempAncho('0');
                else setTempAlto('0');
              }}
              className="h-11 rounded-lg bg-slate-100 hover:bg-rose-50 hover:text-rose-600 text-slate-600 font-semibold text-xs transition-colors flex items-center justify-center cursor-pointer"
            >
              C
            </button>
            <button
              type="button"
              onClick={() => handleKeypadPress('0')}
              className="h-11 rounded-lg bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-900 font-bold text-lg transition-transform flex items-center justify-center cursor-pointer shadow-2xs"
            >
              0
            </button>
            <button
              type="button"
              onClick={handleKeypadDelete}
              className="h-11 rounded-lg bg-slate-100 hover:bg-amber-50 hover:text-amber-700 text-slate-600 transition-colors flex items-center justify-center cursor-pointer"
            >
              <Delete className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleSaveItemMeasurement}
            className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Guardar Medidas de este Ambiente</span>
          </button>
        </div>
      </div>

      {/* NUEVO PANEL: RESUMEN DE MATERIALES E INSUMOS EN OBRA & REPORTE DE FALTANTES */}
      {selectedPedido && (
        <MaterialesObraPanel
          pedido={selectedPedido}
          items={items}
          onOpenHojaTaller={() => setIsHojaTallerModalOpen(true)}
        />
      )}

      {/* 4 BOTONES DE ACCIÓN CRÍTICOS EN CAMPO */}
      <div className="space-y-2">
        <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider px-1">
          Acciones Críticas en Obra:
        </span>

        {/* BOTÓN FALTANTE: REGISTRAR FALTANTE DE INSUMOS CRÍTICOS */}
        <button
          type="button"
          onClick={() => setIsFaltanteModalOpen(true)}
          className="w-full p-3 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-300 text-amber-950 font-bold text-xs flex items-center justify-between transition-all shadow-xs cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-amber-500 text-slate-950 flex items-center justify-center shrink-0 font-black">
              <Package className="w-4 h-4" />
            </div>
            <div className="text-left">
              <div className="text-xs font-bold leading-tight text-amber-950 flex items-center gap-1.5">
                <span>Registrar Faltante de Insumos Críticos</span>
                <span className="text-[9px] uppercase px-1.5 py-0.2 rounded bg-amber-200 text-amber-900">Urgente</span>
              </div>
              <div className="text-[11px] text-amber-800 font-normal">
                Alerta a logística y taller para despacho express o remate
              </div>
            </div>
          </div>
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-amber-500 text-slate-950">
            Reportar
          </span>
        </button>

        {/* BOTÓN 1: NO REALIZADO POR FALTA DE TIEMPO */}
        <button
          type="button"
          onClick={() => setIsRescheduleModalOpen(true)}
          className="w-full p-3 rounded-xl bg-white hover:bg-rose-50/50 border border-rose-200 text-rose-800 font-bold text-xs flex items-center justify-between transition-all shadow-xs cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
              <CalendarX className="w-4 h-4" />
            </div>
            <div className="text-left">
              <div className="text-xs font-bold leading-tight text-rose-900">
                No Realizado por Falta de Tiempo
              </div>
              <div className="text-[11px] text-rose-600/90 font-normal">
                Reprograma automáticamente la ruta a 48 horas
              </div>
            </div>
          </div>
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-rose-100 text-rose-800">
            Reprogramar
          </span>
        </button>

        {/* BOTÓN 2: DEJADO EN OBRA / INCOMPLETO */}
        <button
          type="button"
          onClick={() => setIsDejadoEnObraModalOpen(true)}
          className="w-full p-3 rounded-xl bg-white hover:bg-amber-50/50 border border-amber-200 text-amber-900 font-bold text-xs flex items-center justify-between transition-all shadow-xs cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
              <PackageCheck className="w-4 h-4" />
            </div>
            <div className="text-left">
              <div className="text-xs font-bold leading-tight text-amber-900">
                Dejado en Obra / Obra Incompleta
              </div>
              <div className="text-[11px] text-amber-700 font-normal">
                Marca item entregado y programa remate posterior
              </div>
            </div>
          </div>
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
            Registrar
          </span>
        </button>

        {/* BOTÓN 3: INICIAR GRABACIÓN DE INCIDENCIA */}
        <button
          type="button"
          onClick={() => setIsVoiceModalOpen(true)}
          className="w-full p-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-white font-bold text-xs flex items-center justify-between transition-all shadow-xs cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0">
              <Mic className="w-4 h-4" />
            </div>
            <div className="text-left">
              <div className="text-xs font-bold text-white leading-tight">
                Grabar Nota de Voz de Incidencia
              </div>
              <div className="text-[11px] text-slate-300 font-normal">
                Envía reporte de audio a taller y administración
              </div>
            </div>
          </div>
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-indigo-600 text-white">
            Grabar Voz
          </span>
        </button>
      </div>

      {/* MODAL: REPROGRAMACIÓN POR FALTA DE TIEMPO */}
      {isRescheduleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="w-full max-w-sm bg-white rounded-xl p-4 shadow-2xl border border-slate-200 space-y-3">
            <div className="flex items-center gap-2 text-rose-700 font-bold text-sm">
              <CalendarX className="w-4 h-4" />
              <span>Reprogramar Visita</span>
            </div>
            <p className="text-xs text-slate-600">
              ¿Por qué no se pudo completar la visita a{' '}
              <span className="font-semibold text-slate-900">{selectedPedido?.cliente?.nombre}</span>?
            </p>

            <textarea
              value={rescheduleReason}
              onChange={(e) => setRescheduleReason(e.target.value)}
              rows={3}
              placeholder="Ej: Tránsito colapsado en Panamericana. Cliente avisado..."
              className="w-full border border-slate-200 rounded-lg p-2 text-xs text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
            />

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsRescheduleModalOpen(false)}
                className="px-2.5 py-1.5 rounded-md text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmReschedule}
                className="px-3 py-1.5 rounded-md text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white shadow-xs"
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: DEJADO EN OBRA */}
      {isDejadoEnObraModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="w-full max-w-sm bg-white rounded-xl p-4 shadow-2xl border border-slate-200 space-y-3">
            <div className="flex items-center gap-2 text-amber-800 font-bold text-sm">
              <PackageCheck className="w-4 h-4" />
              <span>Marcar Item Dejado en Obra</span>
            </div>
            <p className="text-xs text-slate-600">
              Se marcará <span className="font-semibold text-slate-900">{selectedItem?.ambiente}</span> como
              entregado físicamente pero pendiente de colocación final.
            </p>

            <textarea
              value={dejadoNotas}
              onChange={(e) => setDejadoNotas(e.target.value)}
              rows={3}
              placeholder="Ej: Falta pintar el dintel por el pintor de obra..."
              className="w-full border border-slate-200 rounded-lg p-2 text-xs text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
            />

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsDejadoEnObraModalOpen(false)}
                className="px-2.5 py-1.5 rounded-md text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmDejadoEnObra}
                className="px-3 py-1.5 rounded-md text-xs font-bold bg-amber-600 hover:bg-amber-500 text-white shadow-xs"
              >
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: MEDIARECORDER AUDIO INCIDENCIA */}
      <VoiceRecorderModal
        isOpen={isVoiceModalOpen}
        onClose={() => setIsVoiceModalOpen(false)}
        onSaveAudio={handleSaveVoiceIncident}
        pedidoNumero={selectedPedido?.numero_orden}
        clienteNombre={selectedPedido?.cliente?.nombre}
      />

      {/* MODAL: WHATSAPP DIRECTO */}
      <WhatsAppQuickModal
        isOpen={isWhatsappModalOpen}
        onClose={() => setIsWhatsappModalOpen(false)}
        pedido={selectedPedido}
        initialTemplate={whatsappTemplate}
      />

      {/* MODAL: REMITO DIGITAL & FIRMA TÁCTIL */}
      <RemitoDigitalModal
        isOpen={isRemitoModalOpen}
        onClose={() => setIsRemitoModalOpen(false)}
        pedido={selectedPedido}
      />

      {/* MODAL: FOTOS DE OBRA Y MEDICIÓN LÁSER BOSCH */}
      <LaserPhotoAnnotationsModal
        isOpen={isLaserPhotoModalOpen}
        onClose={() => {
          setIsLaserPhotoModalOpen(false);
          setInitialLaserFotoId(undefined);
          setInitialLaserItemId(undefined);
        }}
        pedido={selectedPedido}
        items={orderItems}
        initialItemId={initialLaserItemId || selectedItemId}
        initialFotoId={initialLaserFotoId}
        onApplyMeasureToItem={(itemId, nuevoAncho, nuevoAlto) => {
          if (itemId === selectedItemId) {
            if (nuevoAncho !== undefined) setTempAncho(String(nuevoAncho));
            if (nuevoAlto !== undefined) setTempAlto(String(nuevoAlto));
          }
          setSuccessToast('🎯 Medida láser aplicada a la cortina del ambiente');
          setTimeout(() => setSuccessToast(null), 3000);
        }}
      />

      {/* MODAL: EDITOR DE ANOTACIONES Y OBSTÁCULOS */}
      <EditorAnotacionesObstaculosModal
        isOpen={isObstacleEditorOpen}
        onClose={() => setIsObstacleEditorOpen(false)}
        imageUrl={aiAnalyzedPhotoUrl || selectedItem?.fotos_ambiente?.[0] || 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80'}
        pedido={selectedPedido}
        item={selectedItem || null}
        detectedObstacles={aiWallResult?.observaciones_obstaculos || []}
        aiAnalysisResult={aiWallResult}
        onSave={(annotatedUrl, obstaclesList) => {
          setSuccessToast(`🎨 ${obstaclesList.length} anotaciones de obstáculos guardadas en la obra`);
          setTimeout(() => setSuccessToast(null), 3500);
        }}
      />

      {/* MODAL: HOJA DE TALLER */}
      <HojaTallerModal
        isOpen={isHojaTallerModalOpen}
        onClose={() => setIsHojaTallerModalOpen(false)}
        pedido={selectedPedido}
      />

      {/* MODAL: REGISTRAR FALTANTE DE INSUMOS CRÍTICOS */}
      <RegistrarFaltanteModal
        isOpen={isFaltanteModalOpen}
        onClose={() => setIsFaltanteModalOpen(false)}
        pedido={selectedPedido}
        items={items}
        onSuccess={() => {
          setSuccessToast('Faltante crítico notificado a logística y taller');
          setTimeout(() => setSuccessToast(null), 3000);
        }}
      />

      {/* MODAL: AGREGAR OTRA MEDIDA O NUEVO AMBIENTE */}
      <ModalNuevoAmbienteMedida
        isOpen={isNuevoAmbienteModalOpen}
        onClose={() => setIsNuevoAmbienteModalOpen(false)}
        pedido={selectedPedido}
        existingItems={orderItems}
        currentAmbienteName={selectedItem?.ambiente}
        onItemCreated={(newItem) => {
          setSelectedItemId(newItem.id);
          setTempAncho(String(newItem.detalle_tecnico.ancho_mm || 2000));
          setTempAlto(String(newItem.detalle_tecnico.alto_mm || 2200));
          setSuccessToast(`✅ Ambiente "${newItem.ambiente}" creado. ¡Listo para medir!`);
          setTimeout(() => setSuccessToast(null), 3500);
        }}
      />
      {/* MODAL: QR CLIENTE REMITO DIGITAL */}
      {selectedPedido && (
        <QrClienteModal
          isOpen={isQrClienteModalOpen}
          onClose={() => setIsQrClienteModalOpen(false)}
          pedido={selectedPedido}
          items={orderItems}
        />
      )}

      {/* MODAL: SIMULADOR VISUAL DE CORTINAS EN OBRA */}
      <SimuladorCortinaModal
        isOpen={isSimuladorModalOpen}
        onClose={() => setIsSimuladorModalOpen(false)}
        onApplyToQuote={(cfg) => {
          if (selectedItem) {
            selectedItem.tipo_producto = cfg.tipo;
            selectedItem.detalle_tecnico.tela_sku = cfg.telaSku;
            showToast(`🎨 Simulación aplicada: ${cfg.telaSku} (${cfg.color})`);
          }
        }}
      />

      {/* MODAL: RUTA INTELIGENTE DE VISITAS */}
      <RutaOptimizadaModal
        isOpen={isRutaModalOpen}
        onClose={() => setIsRutaModalOpen(false)}
      />

      {/* MODAL: COBRO QR DINÁMICO EN OBRA */}
      {selectedPedido && (
        <QrCobroDinamicoModal
          isOpen={isCobroQrModalOpen}
          onClose={() => setIsCobroQrModalOpen(false)}
          pedido={selectedPedido}
          onPaymentSuccess={() => {
            showToast('💰 Cobro registrado exitosamente en caja');
          }}
        />
      )}

      {/* FSM SUITE MODALS */}
      <AuvoDeskQrModal
        isOpen={isAuvoDeskOpen}
        onClose={() => setIsAuvoDeskOpen(false)}
        selectedPedidoId={selectedPedido?.id}
      />

      {selectedPedido && (
        <GeocercaObraModal
          isOpen={isGeocercaOpen}
          onClose={() => setIsGeocercaOpen(false)}
          pedido={selectedPedido}
          onCompletado={() => {
            showToast('✅ Check-out completado y remito generado');
            setIsNpsOpen(true); // Automatically trigger NPS after checkout
          }}
        />
      )}

      <ControlVehiculosModal
        isOpen={isVehiculosOpen}
        onClose={() => setIsVehiculosOpen(false)}
      />

      <QuickExpenseUpload
        isOpen={isQuickFuelOpen}
        onClose={() => setIsQuickFuelOpen(false)}
        onSuccess={() => {
          showToast('⛽ Rendición de combustible cargada exitosamente');
        }}
      />

      <EncuestaNpsModal
        isOpen={isNpsOpen}
        onClose={() => setIsNpsOpen(false)}
      />

      <CatalogoMuestrarioOfflineModal
        isOpen={isMuestrarioOpen}
        onClose={() => setIsMuestrarioOpen(false)}
        onSelectTela={(tela) => {
          if (selectedItem) {
            selectedItem.detalle_tecnico.tela_sku = tela.codigo_articulo;
            showToast(`✨ Tela ${tela.nombre_coleccion} (${tela.color_nombre}) seleccionada`);
          }
        }}
      />

      <FsmHubModal
        isOpen={isFsmHubOpen}
        onClose={() => setIsFsmHubOpen(false)}
        onSelectPedido={(pId) => setSelectedPedidoId(pId)}
      />

      <FieldInvoicingModal
        isOpen={isFieldInvoicingOpen}
        onClose={() => setIsFieldInvoicingOpen(false)}
        pedidoDefault={selectedPedido}
        onSuccess={() => {
          showToast('🧾 Comprobante de cobro generado con éxito');
        }}
      />

      <UpgradePlanModal
        isOpen={isUpgradeModalOpen}
        onClose={() => setIsUpgradeModalOpen(false)}
        requiredModule="facturacion_campo"
        featureName="Facturador Móvil & Cobro en Obra"
        featureDescription="Emite recibos oficiales de seña y facturas con CAE AFIP en el domicilio del cliente y compártelos al instante por WhatsApp."
        onSuccessUpgrade={() => {
          showToast('✨ ¡Plan Premium Activado! Facturador móvil desbloqueado');
          setIsFieldInvoicingOpen(true);
        }}
      />
    </div>
  );
};

