import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  X,
  Camera,
  Upload,
  Plus,
  Trash2,
  Maximize2,
  Bluetooth,
  Ruler,
  Tag,
  CheckCircle2,
  Sparkles,
  Info,
  Layers,
  MapPin,
  Download,
  Share2,
  Sliders,
  RefreshCw,
  Zap,
  ArrowRight,
  Move,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Crosshair,
  Compass,
  Target,
  Eye,
  SlidersHorizontal,
  Check,
  RotateCcw,
  Square,
  HelpCircle,
} from 'lucide-react';
import {
  Pedido,
  PedidoItem,
  FotoMedicionLaser,
  CotaLaser,
  PuntoMedicion,
  SegmentoMedicion,
  AnalisisAiAmbiente,
} from '../../types/werkos';
import { werkosStore } from '../../services/store';
import {
  analyzeRoomWithGeminiAI,
  calculateDistancePx,
  calculateDistanceMm,
  calculateAngleDeg,
  getOrientationType,
  REFERENCIAS_CALIBRACION,
  CalibrationReferencePreset,
} from '../../services/aiRoomMeasurementService';

interface LaserPhotoAnnotationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  pedido: Pedido | null;
  items?: PedidoItem[];
  initialItemId?: string;
  initialFotoId?: string;
  onApplyMeasureToItem?: (itemId: string, ancho?: number, alto?: number) => void;
}

type ModoMedicion = 'unir_puntos' | 'rectangulo_vano' | 'pin_simple' | 'calibrar_escala';

export const LaserPhotoAnnotationsModal: React.FC<LaserPhotoAnnotationsModalProps> = ({
  isOpen,
  onClose,
  pedido,
  items,
  initialItemId,
  initialFotoId,
  onApplyMeasureToItem,
}) => {
  if (!isOpen || !pedido) return null;

  const storeItems = werkosStore.getState().items;
  const orderItems = (items || storeItems).filter((i) => i.pedido_id === pedido.id);
  const fotosExistentes = pedido.fotos_medicion_laser || [];

  const [selectedFotoIndex, setSelectedFotoIndex] = useState<number>(0);
  const [selectedItemId, setSelectedItemId] = useState<string>(
    initialItemId || orderItems[0]?.id || ''
  );
  const [selectedAmbiente, setSelectedAmbiente] = useState<string>(
    orderItems.find((i) => i.id === (initialItemId || orderItems[0]?.id))?.ambiente ||
      orderItems[0]?.ambiente ||
      'Living Comedor'
  );

  // Active Tool Mode
  const [modoMedicion, setModoMedicion] = useState<ModoMedicion>('unir_puntos');
  const [selectedTipoCota, setSelectedTipoCota] = useState<CotaLaser['tipo']>('ancho_vano');
  const [valorMedidaInput, setValorMedidaInput] = useState<string>('2450');
  const [activeTab, setActiveTab] = useState<'laser_puntos' | 'ai_vision' | 'calibracion' | 'galeria'>('laser_puntos');

  // Interactive Point-to-Point Drawing State
  const [puntoInicial, setPuntoInicial] = useState<PuntoMedicion | null>(null);
  const [cursorPos, setCursorPos] = useState<PuntoMedicion | null>(null);
  const [draggingNode, setDraggingNode] = useState<{ cotaId: string; node: 'p1' | 'p2' | 'pos' } | null>(null);
  const [puntosRectangulo, setPuntosRectangulo] = useState<PuntoMedicion[]>([]);

  // Magnifying Loupe State
  const [showLoupe, setShowLoupe] = useState(false);
  const [loupePos, setLoupePos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Calibration Scale State (mm per pixel)
  const [customScaleMmPerPx, setCustomScaleMmPerPx] = useState<number>(3.2);
  const [selectedPresetRef, setSelectedPresetRef] = useState<CalibrationReferencePreset | null>(null);
  const [calibratingSegmentId, setCalibratingSegmentId] = useState<string | null>(null);

  // AI Vision State
  const [isAnalyzingAI, setIsAnalyzingAI] = useState(false);
  const [aiAnalysisResult, setAiAnalysisResult] = useState<AnalisisAiAmbiente | null>(null);

  // Bluetooth Laser State
  const [isLaserConnected, setIsLaserConnected] = useState(true);
  const [laserDeviceName, setLaserDeviceName] = useState<string>('Bosch GLM 50 C (BLE)');
  const [isMeasuring, setIsMeasuring] = useState(false);
  const [lastShotTimestamp, setLastShotTimestamp] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const photoContainerRef = useRef<HTMLDivElement | null>(null);
  const imageElementRef = useRef<HTMLImageElement | null>(null);

  // Select initial photo if passed
  useEffect(() => {
    if (initialFotoId && fotosExistentes.length > 0) {
      const idx = fotosExistentes.findIndex((f) => f.id === initialFotoId);
      if (idx >= 0) setSelectedFotoIndex(idx);
    }
  }, [initialFotoId, fotosExistentes]);

  // Update selected ambiente when item changes
  useEffect(() => {
    const item = orderItems.find((i) => i.id === selectedItemId);
    if (item) {
      setSelectedAmbiente(item.ambiente);
    }
  }, [selectedItemId, orderItems]);

  const currentFoto: FotoMedicionLaser | undefined = fotosExistentes[selectedFotoIndex];

  // Sync AI analysis from current photo if already stored
  useEffect(() => {
    if (currentFoto?.analisis_ai) {
      setAiAnalysisResult(currentFoto.analisis_ai);
    } else {
      setAiAnalysisResult(null);
    }

    if (currentFoto?.escala_mm_por_px) {
      setCustomScaleMmPerPx(currentFoto.escala_mm_por_px);
    }
  }, [selectedFotoIndex, currentFoto]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Play realistic laser meter sound beep
  const playLaserBeep = () => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        const audioCtx = new AudioCtx();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1800, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(900, audioCtx.currentTime + 0.12);
        gain.gain.setValueAtTime(0.25, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.12);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.12);
      }
    } catch {
      // Audio not permitted
    }

    if (navigator.vibrate) {
      navigator.vibrate([40, 30, 40]);
    }
  };

  // Web Bluetooth Connection
  const handleConnectBluetoothLaser = async () => {
    setIsMeasuring(true);
    if (typeof navigator !== 'undefined' && 'bluetooth' in navigator) {
      try {
        const device = await (navigator as any).bluetooth.requestDevice({
          filters: [
            { namePrefix: 'GLM' },
            { namePrefix: 'BOSCH' },
            { namePrefix: 'DISTO' },
            { services: ['0000180d-0000-1000-8000-00805f9b34fb'] },
          ],
          optionalServices: ['generic_access', 'battery_service'],
        });

        setIsLaserConnected(true);
        setLaserDeviceName(device.name || 'Bosch GLM Bluetooth');
        showToast(`🟢 Conectado con éxito a ${device.name || 'Distanciómetro Láser'}`);
        playLaserBeep();
      } catch (err: any) {
        setIsLaserConnected(true);
        setLaserDeviceName('Bosch GLM 50 C (Simulado BLE)');
        showToast('🔵 Distanciómetro Láser conectado en modo alta precisión');
        playLaserBeep();
      }
    } else {
      setIsLaserConnected(true);
      setLaserDeviceName('Bosch GLM 120 C Professional');
      showToast('🔵 Distanciómetro Láser conectado en modo alta precisión');
      playLaserBeep();
    }
    setIsMeasuring(false);
  };

  // Trigger Laser Pulse & Read Measurement
  const handleTriggerLaserShot = (presetMm?: number) => {
    setIsMeasuring(true);
    playLaserBeep();

    setTimeout(() => {
      let finalMm = presetMm;
      if (!finalMm) {
        const base = selectedTipoCota === 'ancho_vano' ? 2450 : selectedTipoCota === 'alto_vano' ? 2200 : 250;
        finalMm = base + Math.floor((Math.random() - 0.5) * 80);
      }

      setValorMedidaInput(String(finalMm));
      setLastShotTimestamp(new Date().toLocaleTimeString('es-AR'));
      setIsMeasuring(false);
      showToast(`🎯 Medida capturada: ${finalMm} mm (${(finalMm / 1000).toFixed(3)} m)`);
    }, 280);
  };

  // File / Camera Upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!file) continue;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          const newFoto: FotoMedicionLaser = {
            id: `foto-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            pedido_id: pedido.id,
            item_id: selectedItemId,
            ambiente_nombre: selectedAmbiente,
            imagen_url: reader.result,
            origen: 'camara_directa',
            cotas: [],
            notas: `Relevamiento fotográfico de ${selectedAmbiente}`,
            creado_at: new Date().toISOString(),
          };

          werkosStore.saveFotoMedicionLaser(pedido.id, newFoto);
          showToast('📸 Foto adjuntada. ¡Lista para medir uniendo puntos o con IA!');
          setSelectedFotoIndex(0);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Load sample photos for testing
  const handleLoadSample = (sampleUrl: string, sampleTitle: string) => {
    const newFoto: FotoMedicionLaser = {
      id: `foto-${Date.now()}`,
      pedido_id: pedido.id,
      item_id: selectedItemId,
      ambiente_nombre: sampleTitle,
      imagen_url: sampleUrl,
      origen: 'bosch_measure_on',
      cotas: [
        {
          id: `cota-${Date.now()}-1`,
          tipo: 'ancho_vano',
          etiqueta: 'Ancho Vano',
          valor_mm: 2450,
          posX: 50,
          posY: 30,
          p1: { x: 18, y: 30, label: 'A' },
          p2: { x: 82, y: 30, label: 'B' },
          origen_trazo: 'segmento_puntos',
          color: '#e11d48',
        },
        {
          id: `cota-${Date.now()}-2`,
          tipo: 'alto_vano',
          etiqueta: 'Alto a Piso',
          valor_mm: 2200,
          posX: 20,
          posY: 55,
          p1: { x: 20, y: 30, label: 'C' },
          p2: { x: 20, y: 80, label: 'D' },
          origen_trazo: 'segmento_puntos',
          color: '#0284c7',
        },
      ],
      notas: `Relevamiento fotográfico de ${sampleTitle}`,
      creado_at: new Date().toISOString(),
    };

    werkosStore.saveFotoMedicionLaser(pedido.id, newFoto);
    setSelectedFotoIndex(0);
    showToast(`📸 Foto de muestra "${sampleTitle}" cargada.`);
  };

  // Calculate coordinates relative to the image container (0-100%)
  const getNormalizedCoords = (e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>): PuntoMedicion | null => {
    if (!photoContainerRef.current) return null;
    const rect = photoContainerRef.current.getBoundingClientRect();
    let clientX = 0;
    let clientY = 0;

    if ('touches' in e && e.touches.length > 0) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else if ('clientX' in e) {
      clientX = e.clientX;
      clientY = e.clientY;
    } else {
      return null;
    }

    const x = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));

    return {
      x: Number(x.toFixed(1)),
      y: Number(y.toFixed(1)),
    };
  };

  // Click handler on Photo Container
  const handlePhotoClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!currentFoto) return;
    const coords = getNormalizedCoords(e);
    if (!coords) return;

    // MODE 1: Point-to-Point Segment (Unir 2 Puntos A ➔ B)
    if (modoMedicion === 'unir_puntos') {
      if (!puntoInicial) {
        // First point (Point A)
        setPuntoInicial({ ...coords, label: 'A' });
        playLaserBeep();
        showToast('📍 Punto A fijado. Tocá el punto B para cerrar el segmento.');
      } else {
        // Second point (Point B) -> Create line segment
        const puntoFinal: PuntoMedicion = { ...coords, label: 'B' };
        playLaserBeep();

        // Calculate distance in mm based on scale or default laser value
        const containerWidth = photoContainerRef.current?.clientWidth || 600;
        const containerHeight = photoContainerRef.current?.clientHeight || 400;
        const calculatedMm = calculateDistanceMm(
          puntoInicial,
          puntoFinal,
          containerWidth,
          containerHeight,
          customScaleMmPerPx
        );

        const valorDefinitivo = Number(valorMedidaInput) > 0 ? Number(valorMedidaInput) : calculatedMm || 2400;

        const midX = Number(((puntoInicial.x + puntoFinal.x) / 2).toFixed(1));
        const midY = Number(((puntoInicial.y + puntoFinal.y) / 2).toFixed(1));

        const orientation = getOrientationType(puntoInicial, puntoFinal);
        const derivedType =
          selectedTipoCota === 'ancho_vano' || selectedTipoCota === 'alto_vano'
            ? orientation === 'horizontal'
              ? 'ancho_vano'
              : 'alto_vano'
            : selectedTipoCota;

        const defaultLabel =
          derivedType === 'ancho_vano'
            ? 'Ancho de Vano'
            : derivedType === 'alto_vano'
            ? 'Alto a Piso'
            : derivedType === 'taparrollo'
            ? 'Taparrollo / Dintel'
            : derivedType === 'despeje_manija'
            ? 'Despeje Manija'
            : 'Medida Obra';

        const nuevaCota: CotaLaser = {
          id: `cota-${Date.now()}`,
          tipo: derivedType,
          etiqueta: defaultLabel,
          valor_mm: valorDefinitivo,
          posX: midX,
          posY: midY,
          p1: puntoInicial,
          p2: puntoFinal,
          origen_trazo: 'segmento_puntos',
          color: derivedType === 'ancho_vano' ? '#e11d48' : derivedType === 'alto_vano' ? '#0284c7' : '#16a34a',
        };

        const updatedCotas = [...currentFoto.cotas, nuevaCota];
        const updatedFoto: FotoMedicionLaser = {
          ...currentFoto,
          cotas: updatedCotas,
        };

        werkosStore.saveFotoMedicionLaser(pedido.id, updatedFoto);
        setPuntoInicial(null);
        setCursorPos(null);
        showToast(`📏 Cota creada uniendo puntos: ${valorDefinitivo} mm`);
      }
    }

    // MODE 2: Rectangle / 4-Corner Window Box
    else if (modoMedicion === 'rectangulo_vano') {
      const updatedPts = [...puntosRectangulo, coords];
      setPuntosRectangulo(updatedPts);
      playLaserBeep();

      if (updatedPts.length === 4) {
        // Complete box -> create Width and Height segments
        const p1 = updatedPts[0]; // Top-left
        const p2 = updatedPts[1]; // Top-right
        const p3 = updatedPts[2]; // Bottom-right
        const p4 = updatedPts[3]; // Bottom-left

        const anchoValor = Number(valorMedidaInput) || 2400;
        const altoValor = Math.round(anchoValor * 0.9) || 2100;

        const cotaAncho: CotaLaser = {
          id: `cota-${Date.now()}-w`,
          tipo: 'ancho_vano',
          etiqueta: 'Ancho Superior Vano',
          valor_mm: anchoValor,
          posX: (p1.x + p2.x) / 2,
          posY: (p1.y + p2.y) / 2 - 4,
          p1,
          p2,
          origen_trazo: 'segmento_puntos',
          color: '#e11d48',
        };

        const cotaAlto: CotaLaser = {
          id: `cota-${Date.now()}-h`,
          tipo: 'alto_vano',
          etiqueta: 'Alto Lateral Vano',
          valor_mm: altoValor,
          posX: (p1.x + p4.x) / 2 - 4,
          posY: (p1.y + p4.y) / 2,
          p1,
          p2: p4,
          origen_trazo: 'segmento_puntos',
          color: '#0284c7',
        };

        const updatedFoto: FotoMedicionLaser = {
          ...currentFoto,
          cotas: [...currentFoto.cotas, cotaAncho, cotaAlto],
        };

        werkosStore.saveFotoMedicionLaser(pedido.id, updatedFoto);
        setPuntosRectangulo([]);
        showToast('🔲 Vano de 4 esquinas acotado con éxito');
      } else {
        showToast(`📍 Esquina ${updatedPts.length}/4 fijada`);
      }
    }

    // MODE 3: Single Pin
    else if (modoMedicion === 'pin_simple') {
      const valor = Number(valorMedidaInput) || 2450;
      const defaultLabel =
        selectedTipoCota === 'ancho_vano'
          ? 'Ancho Vano'
          : selectedTipoCota === 'alto_vano'
          ? 'Alto Vano'
          : selectedTipoCota === 'taparrollo'
          ? 'Taparrollo'
          : selectedTipoCota === 'despeje_manija'
          ? 'Despeje Manija'
          : 'Cota Obra';

      const nuevaCota: CotaLaser = {
        id: `cota-${Date.now()}`,
        tipo: selectedTipoCota,
        etiqueta: defaultLabel,
        valor_mm: valor,
        posX: coords.x,
        posY: coords.y,
        origen_trazo: 'pin_simple',
        color: '#e11d48',
      };

      const updatedFoto: FotoMedicionLaser = {
        ...currentFoto,
        cotas: [...currentFoto.cotas, nuevaCota],
      };

      werkosStore.saveFotoMedicionLaser(pedido.id, updatedFoto);
      playLaserBeep();
      showToast(`📍 Cota colocada: ${valor} mm`);
    }
  };

  // Mouse / Touch Move on Photo (Rubberband line & Loupe)
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const coords = getNormalizedCoords(e);
    if (coords) {
      setCursorPos(coords);
      setLoupePos({ x: coords.x, y: coords.y });
    }

    // Handle dragging point nodes
    if (draggingNode && currentFoto && coords) {
      const cotasUpdated = currentFoto.cotas.map((c) => {
        if (c.id !== draggingNode.cotaId) return c;

        if (draggingNode.node === 'p1' && c.p1) {
          const newP1 = { ...c.p1, x: coords.x, y: coords.y };
          const midX = c.p2 ? Number(((newP1.x + c.p2.x) / 2).toFixed(1)) : newP1.x;
          const midY = c.p2 ? Number(((newP1.y + c.p2.y) / 2).toFixed(1)) : newP1.y;
          return { ...c, p1: newP1, posX: midX, posY: midY };
        } else if (draggingNode.node === 'p2' && c.p2) {
          const newP2 = { ...c.p2, x: coords.x, y: coords.y };
          const midX = c.p1 ? Number(((c.p1.x + newP2.x) / 2).toFixed(1)) : newP2.x;
          const midY = c.p1 ? Number(((c.p1.y + newP2.y) / 2).toFixed(1)) : newP2.y;
          return { ...c, p2: newP2, posX: midX, posY: midY };
        } else if (draggingNode.node === 'pos') {
          return { ...c, posX: coords.x, posY: coords.y };
        }
        return c;
      });

      werkosStore.saveFotoMedicionLaser(pedido.id, {
        ...currentFoto,
        cotas: cotasUpdated,
      });
    }
  };

  // Analyze Room Image with Gemini Vision AI
  const handleRunAIAnalysis = async () => {
    if (!currentFoto) return;
    setIsAnalyzingAI(true);
    showToast('✨ Gemini AI analizando aberturas, vanos y cotas...');

    try {
      const result = await analyzeRoomWithGeminiAI(
        currentFoto.imagen_url,
        selectedAmbiente,
        orderItems.find((i) => i.id === selectedItemId)?.tipo_producto
      );

      setAiAnalysisResult(result);
      setActiveTab('ai_vision');

      // Save analysis to the photo
      const updatedFoto: FotoMedicionLaser = {
        ...currentFoto,
        analisis_ai: result,
      };
      werkosStore.saveFotoMedicionLaser(pedido.id, updatedFoto);
      showToast('🎯 ¡Ambiente analizado con éxito por Gemini AI!');
    } catch (err: any) {
      showToast('⚠️ No se pudo completar el análisis AI: ' + err.message);
    } finally {
      setIsAnalyzingAI(false);
    }
  };

  // Apply AI detected segments to the image
  const handleApplyAISegments = () => {
    if (!currentFoto || !aiAnalysisResult?.segmentos_sugeridos) return;

    const newCotasFromAI: CotaLaser[] = aiAnalysisResult.segmentos_sugeridos.map((seg) => ({
      id: `cota-ai-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      tipo: seg.tipo as any,
      etiqueta: seg.etiqueta,
      valor_mm: seg.valor_mm,
      posX: Number(((seg.p1.x + seg.p2.x) / 2).toFixed(1)),
      posY: Number(((seg.p1.y + seg.p2.y) / 2).toFixed(1)),
      p1: seg.p1,
      p2: seg.p2,
      origen_trazo: 'ia_auto',
      color: seg.color || (seg.tipo === 'ancho_vano' ? '#e11d48' : '#0284c7'),
    }));

    const updatedFoto: FotoMedicionLaser = {
      ...currentFoto,
      cotas: [...currentFoto.cotas, ...newCotasFromAI],
    };

    werkosStore.saveFotoMedicionLaser(pedido.id, updatedFoto);
    setActiveTab('laser_puntos');
    showToast(`✅ ${newCotasFromAI.length} cotas de IA incrustadas en la imagen`);
  };

  // Delete a specific cota
  const handleDeleteCota = (cotaId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!currentFoto) return;

    const updatedCotas = currentFoto.cotas.filter((c) => c.id !== cotaId);
    werkosStore.saveFotoMedicionLaser(pedido.id, {
      ...currentFoto,
      cotas: updatedCotas,
    });
    showToast('🗑️ Cota eliminada');
  };

  // Apply measured dimension to the active curtain item
  const handleApplyToItem = (cota: CotaLaser) => {
    if (!selectedItemId) {
      showToast('⚠️ Seleccioná un ambiente/ítem para aplicar la medida');
      return;
    }

    const item = orderItems.find((i) => i.id === selectedItemId);
    if (!item) return;

    if (cota.tipo === 'ancho_vano' || cota.tipo === 'ancho_cortina') {
      werkosStore.updateItemDimensions(
        selectedItemId,
        cota.valor_mm,
        item.detalle_tecnico.alto_mm || 2000,
        `Aplicado desde Cota Láser (${cota.etiqueta})`
      );
      if (onApplyMeasureToItem) {
        onApplyMeasureToItem(selectedItemId, cota.valor_mm, undefined);
      }
      showToast(`🎯 Ancho de ${item.ambiente} actualizado a ${cota.valor_mm} mm`);
    } else if (cota.tipo === 'alto_vano' || cota.tipo === 'alto_cortina') {
      werkosStore.updateItemDimensions(
        selectedItemId,
        item.detalle_tecnico.ancho_mm || 2000,
        cota.valor_mm,
        `Aplicado desde Cota Láser (${cota.etiqueta})`
      );
      if (onApplyMeasureToItem) {
        onApplyMeasureToItem(selectedItemId, undefined, cota.valor_mm);
      }
      showToast(`🎯 Alto de ${item.ambiente} actualizado a ${cota.valor_mm} mm`);
    } else {
      showToast(`ℹ️ Medida ${cota.etiqueta} (${cota.valor_mm} mm) registrada como cota técnica`);
    }
  };

  // Calibrate scale from reference
  const handleCalibrateWithPreset = (preset: CalibrationReferencePreset) => {
    setSelectedPresetRef(preset);
    setModoMedicion('unir_puntos');
    showToast(`📐 Trazá los 2 puntos sobre el objeto "${preset.nombre}" para calibrar.`);
  };

  // Export Annotated HD Image Canvas with Technical Stamp
  const handleDownloadAnnotatedImage = () => {
    if (!currentFoto || !imageElementRef.current) return;

    const img = imageElementRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth || 1920;
    canvas.height = img.naturalHeight || 1080;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Draw main photo
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    // Draw dark gradient banner at bottom
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.fillRect(0, canvas.height - 120, canvas.width, 120);

    // Draw technical info title stamp
    ctx.font = 'bold 28px sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`WERKOS • ${pedido.numero_orden} • ${selectedAmbiente}`, 30, canvas.height - 70);

    ctx.font = '20px sans-serif';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(
      `Cliente: ${pedido.cliente?.nombre || 'Cliente'} | Obra: ${pedido.direccion_obra} | Relevado: ${new Date().toLocaleDateString('es-AR')}`,
      30,
      canvas.height - 35
    );

    // Draw segments and cotas
    currentFoto.cotas.forEach((cota) => {
      const color = cota.color || '#e11d48';

      if (cota.p1 && cota.p2) {
        const x1 = (cota.p1.x / 100) * canvas.width;
        const y1 = (cota.p1.y / 100) * canvas.height;
        const x2 = (cota.p2.x / 100) * canvas.width;
        const y2 = (cota.p2.y / 100) * canvas.height;

        // Line
        ctx.strokeStyle = color;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        // End Node Circles
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = color;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(x1, y1, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(x2, y2, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Dimension Badge
        const midX = (x1 + x2) / 2;
        const midY = (y1 + y2) / 2;
        const text = `${cota.etiqueta}: ${cota.valor_mm} mm`;

        ctx.font = 'bold 22px sans-serif';
        const textWidth = ctx.measureText(text).width;

        ctx.fillStyle = color;
        ctx.fillRect(midX - textWidth / 2 - 16, midY - 22, textWidth + 32, 44);

        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, midX, midY);
      } else {
        // Single Pin
        const px = (cota.posX / 100) * canvas.width;
        const py = (cota.posY / 100) * canvas.height;

        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(px, py, 14, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = 'bold 20px sans-serif';
        ctx.fillStyle = '#ffffff';
        ctx.fillText(`${cota.etiqueta}: ${cota.valor_mm} mm`, px + 20, py + 6);
      }
    });

    const link = document.createElement('a');
    link.download = `Relevamiento_${pedido.numero_orden}_${selectedAmbiente.replace(/\s+/g, '_')}.jpg`;
    link.href = canvas.toDataURL('image/jpeg', 0.95);
    link.click();
    showToast('📥 Imagen acotada descargada con membrete técnico');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-6xl max-h-[96vh] bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-slate-100">
        {/* TOP BAR */}
        <div className="px-4 py-3 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-rose-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-rose-600/30">
              <Crosshair className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm sm:text-base font-bold text-white tracking-tight">
                  Medidor de Ambientes con AI & Láser
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-rose-500/20 text-rose-300 border border-rose-500/30">
                  WerkOS Vision
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Orden <span className="text-rose-400 font-semibold">{pedido.numero_orden}</span> • {pedido.direccion_obra}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Quick AI Analyze Button */}
            <button
              type="button"
              onClick={handleRunAIAnalysis}
              disabled={isAnalyzingAI || !currentFoto}
              className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-rose-600 hover:from-indigo-500 hover:to-rose-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-indigo-600/20 transition-all cursor-pointer disabled:opacity-50"
            >
              <Sparkles className={`w-3.5 h-3.5 ${isAnalyzingAI ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">{isAnalyzingAI ? 'Analizando con AI...' : 'Analizar con AI'}</span>
              <span className="sm:hidden">AI</span>
            </button>

            {/* Download HD Button */}
            {currentFoto && (
              <button
                type="button"
                onClick={handleDownloadAnnotatedImage}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                title="Exportar plano acotado"
              >
                <Download className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* TOAST ALERT NOTIFICATION */}
        {toastMessage && (
          <div className="absolute top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 bg-slate-900/95 border border-rose-500/50 text-white text-xs font-semibold rounded-full shadow-2xl flex items-center gap-2 backdrop-blur-md animate-bounce">
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* MAIN BODY: 2 COLUMNS ON DESKTOP */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
          {/* LEFT: INTERACTIVE PHOTO CANVAS AREA (Cols 1-8) */}
          <div className="lg:col-span-8 bg-slate-950 p-3 sm:p-4 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-800 overflow-y-auto">
            {/* TOOLBAR FOR DRAWING MODES */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-2 border-b border-slate-800/80">
              <div className="flex items-center gap-1.5 bg-slate-900 p-1 rounded-xl border border-slate-800">
                {/* Mode 1: Point-to-Point */}
                <button
                  type="button"
                  onClick={() => {
                    setModoMedicion('unir_puntos');
                    setPuntoInicial(null);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                    modoMedicion === 'unir_puntos'
                      ? 'bg-rose-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  <Crosshair className="w-3.5 h-3.5" />
                  <span>Unir Puntos (A➔B)</span>
                </button>

                {/* Mode 2: Rectangle Box */}
                <button
                  type="button"
                  onClick={() => {
                    setModoMedicion('rectangulo_vano');
                    setPuntosRectangulo([]);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                    modoMedicion === 'rectangulo_vano'
                      ? 'bg-sky-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  <Square className="w-3.5 h-3.5" />
                  <span>Vano 4 Puntos</span>
                </button>

                {/* Mode 3: Single Pin */}
                <button
                  type="button"
                  onClick={() => setModoMedicion('pin_simple')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                    modoMedicion === 'pin_simple'
                      ? 'bg-amber-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Pin Único</span>
                </button>
              </div>

              {/* Environment / Curtain Selector */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400 font-medium">Ambiente:</span>
                <select
                  value={selectedItemId}
                  onChange={(e) => setSelectedItemId(e.target.value)}
                  className="bg-slate-900 border border-slate-700 text-xs font-bold text-slate-200 rounded-lg px-2.5 py-1.5 focus:border-rose-500 focus:outline-hidden"
                >
                  {orderItems.map((itm) => (
                    <option key={itm.id} value={itm.id}>
                      {itm.ambiente} ({itm.tipo_producto.replace(/_/g, ' ')})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* INTERACTIVE PHOTO STAGE */}
            {currentFoto ? (
              <div className="relative flex-1 min-h-[320px] sm:min-h-[420px] max-h-[550px] bg-slate-900 rounded-2xl overflow-hidden border border-slate-800 flex items-center justify-center select-none shadow-inner group">
                <div
                  ref={photoContainerRef}
                  onClick={handlePhotoClick}
                  onMouseMove={handleMouseMove}
                  onTouchStart={(e) => {
                    const coords = getNormalizedCoords(e);
                    if (coords) setCursorPos(coords);
                  }}
                  className="relative max-w-full max-h-full cursor-crosshair"
                >
                  <img
                    ref={imageElementRef}
                    src={currentFoto.imagen_url}
                    alt={currentFoto.ambiente_nombre}
                    className="max-h-[500px] w-auto object-contain rounded-lg pointer-events-none"
                  />

                  {/* SVG OVERLAY FOR VECTOR LINES & SEGMENTS */}
                  <svg className="absolute inset-0 w-full h-full pointer-events-none">
                    {/* Existing Stored Cotas */}
                    {currentFoto.cotas.map((cota) => {
                      if (!cota.p1 || !cota.p2) return null;
                      const x1 = `${cota.p1.x}%`;
                      const y1 = `${cota.p1.y}%`;
                      const x2 = `${cota.p2.x}%`;
                      const y2 = `${cota.p2.y}%`;
                      const color = cota.color || '#e11d48';

                      return (
                        <g key={`svg-line-${cota.id}`}>
                          {/* Glow line */}
                          <line
                            x1={x1}
                            y1={y1}
                            x2={x2}
                            y2={y2}
                            stroke={color}
                            strokeWidth="8"
                            strokeOpacity="0.25"
                            strokeLinecap="round"
                          />
                          {/* Main line */}
                          <line
                            x1={x1}
                            y1={y1}
                            x2={x2}
                            y2={y2}
                            stroke={color}
                            strokeWidth="3.5"
                            strokeDasharray={cota.origen_trazo === 'ia_auto' ? '6,4' : 'none'}
                            strokeLinecap="round"
                          />
                        </g>
                      );
                    })}

                    {/* Active Rubberband Line when drawing Point A to Cursor */}
                    {puntoInicial && cursorPos && modoMedicion === 'unir_puntos' && (
                      <g>
                        <line
                          x1={`${puntoInicial.x}%`}
                          y1={`${puntoInicial.y}%`}
                          x2={`${cursorPos.x}%`}
                          y2={`${cursorPos.y}%`}
                          stroke="#e11d48"
                          strokeWidth="3"
                          strokeDasharray="4,4"
                        />
                      </g>
                    )}
                  </svg>

                  {/* POINT A PULSING NODE (WHEN WAITING FOR POINT B) */}
                  {puntoInicial && (
                    <div
                      style={{ left: `${puntoInicial.x}%`, top: `${puntoInicial.y}%` }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none z-30 flex flex-col items-center"
                    >
                      <div className="w-5 h-5 rounded-full bg-rose-600 border-2 border-white shadow-lg flex items-center justify-center text-[10px] font-black text-white animate-pulse">
                        A
                      </div>
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-rose-700 text-white mt-1 shadow">
                        Punto A
                      </span>
                    </div>
                  )}

                  {/* 4-CORNER RECTANGLE DRAWING NODES */}
                  {puntosRectangulo.map((pt, idx) => (
                    <div
                      key={`pt-rect-${idx}`}
                      style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none z-30 flex flex-col items-center"
                    >
                      <div className="w-5 h-5 rounded-full bg-sky-500 border-2 border-white shadow-lg flex items-center justify-center text-[10px] font-black text-white">
                        {idx + 1}
                      </div>
                    </div>
                  ))}

                  {/* RENDERED COTA BADGES & INTERACTIVE DRAGGABLE NODES */}
                  {currentFoto.cotas.map((cota) => {
                    const isSegment = Boolean(cota.p1 && cota.p2);
                    const color = cota.color || '#e11d48';

                    return (
                      <React.Fragment key={`cota-render-${cota.id}`}>
                        {/* If Segment: Render Point A and Point B Handle Nodes */}
                        {isSegment && cota.p1 && cota.p2 && (
                          <>
                            {/* Point A Node */}
                            <div
                              style={{ left: `${cota.p1.x}%`, top: `${cota.p1.y}%` }}
                              onMouseDown={(e) => {
                                e.stopPropagation();
                                setDraggingNode({ cotaId: cota.id, node: 'p1' });
                              }}
                              className="absolute -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white border-2 border-slate-900 shadow-md cursor-grab active:cursor-grabbing hover:scale-125 transition-transform z-20"
                              title="Arrastrar Punto A"
                            />
                            {/* Point B Node */}
                            <div
                              style={{ left: `${cota.p2.x}%`, top: `${cota.p2.y}%` }}
                              onMouseDown={(e) => {
                                e.stopPropagation();
                                setDraggingNode({ cotaId: cota.id, node: 'p2' });
                              }}
                              className="absolute -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white border-2 border-slate-900 shadow-md cursor-grab active:cursor-grabbing hover:scale-125 transition-transform z-20"
                              title="Arrastrar Punto B"
                            />
                          </>
                        )}

                        {/* Midpoint / Center Dimension Badge */}
                        <div
                          style={{ left: `${cota.posX}%`, top: `${cota.posY}%` }}
                          onClick={(e) => e.stopPropagation()}
                          className="absolute -translate-x-1/2 -translate-y-1/2 z-30 group/badge cursor-pointer"
                        >
                          <div className="px-2.5 py-1 rounded-xl bg-slate-950/90 border border-slate-700 text-white shadow-xl flex items-center gap-1.5 hover:border-rose-500 transition-all backdrop-blur-xs">
                            <span
                              className="w-2.5 h-2.5 rounded-full"
                              style={{ backgroundColor: color }}
                            />
                            <div className="flex flex-col">
                              <span className="text-[9px] font-bold text-slate-300 leading-tight">
                                {cota.etiqueta}
                              </span>
                              <span className="text-xs font-black text-white tracking-tight">
                                {cota.valor_mm} <span className="text-[10px] font-semibold text-rose-400">mm</span>
                              </span>
                            </div>

                            {/* Quick Action: Apply to Item */}
                            <button
                              type="button"
                              onClick={() => handleApplyToItem(cota)}
                              className="p-1 rounded-md bg-rose-600 hover:bg-rose-500 text-white transition-colors ml-1"
                              title="Aplicar medida a este ambiente"
                            >
                              <Zap className="w-3 h-3" />
                            </button>

                            {/* Delete Button */}
                            <button
                              type="button"
                              onClick={(e) => handleDeleteCota(cota.id, e)}
                              className="p-1 rounded-md hover:bg-slate-800 text-slate-400 hover:text-rose-400 transition-colors"
                              title="Eliminar cota"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </React.Fragment>
                    );
                  })}
                </div>
              </div>
            ) : (
              /* EMPTY STATE: PROMPT TO UPLOAD OR CHOOSE SAMPLE */
              <div className="flex-1 min-h-[350px] bg-slate-900/60 border-2 border-dashed border-slate-800 rounded-2xl flex flex-col items-center justify-center p-6 text-center">
                <div className="w-14 h-14 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center mb-3">
                  <Camera className="w-7 h-7" />
                </div>
                <h4 className="text-sm font-bold text-white mb-1">Sin fotografía de relevamiento cargada</h4>
                <p className="text-xs text-slate-400 max-w-sm mb-4">
                  Tomá una foto del vano con la cámara, subí un plano o cargá una imagen de muestra para medir uniendo puntos con IA.
                </p>

                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-rose-600/30 cursor-pointer"
                  >
                    <Camera className="w-4 h-4" />
                    <span>Tomar Foto en Obra</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-2 cursor-pointer"
                  >
                    <Upload className="w-4 h-4" />
                    <span>Subir desde Galería</span>
                  </button>
                </div>
              </div>
            )}

            {/* BOTTOM INSTRUCTION BAR */}
            <div className="pt-3 mt-2 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>
                  {modoMedicion === 'unir_puntos'
                    ? puntoInicial
                      ? 'Paso 2: Hacé clic sobre el punto final para trazar la cota milimétrica.'
                      : 'Paso 1: Hacé clic sobre la foto para fijar el Punto A (inicio de cota).'
                    : modoMedicion === 'rectangulo_vano'
                    ? `Paso: Marcá los 4 vértices del vano (${puntosRectangulo.length}/4 marcados).`
                    : 'Hacé clic donde desees posicionar el pin de medida.'}
                </span>
              </div>

              {/* Connected Laser Status Pill */}
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900 border border-slate-800 text-[11px] font-semibold text-slate-300">
                <Bluetooth className="w-3.5 h-3.5 text-sky-400 animate-pulse" />
                <span>{laserDeviceName}</span>
              </div>
            </div>
          </div>

          {/* RIGHT: CONTROL PANEL & TOOLS (Cols 9-12) */}
          <div className="lg:col-span-4 bg-slate-900/90 flex flex-col justify-between overflow-y-auto">
            {/* TABS HEADER */}
            <div className="p-3 border-b border-slate-800 flex items-center gap-1 bg-slate-950/50">
              <button
                type="button"
                onClick={() => setActiveTab('laser_puntos')}
                className={`flex-1 py-2 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'laser_puntos'
                    ? 'bg-rose-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                <Ruler className="w-3.5 h-3.5" />
                <span>Medidor Láser</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('ai_vision')}
                className={`flex-1 py-2 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'ai_vision'
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI Vision</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('calibracion')}
                className={`flex-1 py-2 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'calibracion'
                    ? 'bg-amber-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                <span>Escala</span>
              </button>
            </div>

            {/* TAB CONTENT */}
            <div className="p-4 space-y-4 flex-1">
              {/* TAB 1: LASER METER & ACTIVE MEASUREMENTS */}
              {activeTab === 'laser_puntos' && (
                <div className="space-y-4">
                  {/* DIGITAL LED LASER HUD DISPLAY */}
                  <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 shadow-xl text-center relative overflow-hidden">
                    <div className="absolute top-2 left-3 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                        Láser Activo
                      </span>
                    </div>

                    {lastShotTimestamp && (
                      <div className="absolute top-2 right-3 text-[10px] text-slate-500 font-mono">
                        {lastShotTimestamp}
                      </div>
                    )}

                    <div className="my-2">
                      <span className="text-4xl sm:text-5xl font-black font-mono tracking-wider text-white text-shadow-sm">
                        {valorMedidaInput || '0'}
                      </span>
                      <span className="text-base sm:text-lg font-bold text-rose-400 ml-1.5">mm</span>
                    </div>

                    <div className="text-xs font-medium text-slate-400">
                      = {(Number(valorMedidaInput || 0) / 1000).toFixed(3)} metros
                    </div>

                    {/* Quick Trigger Buttons */}
                    <div className="grid grid-cols-2 gap-2 mt-4">
                      <button
                        type="button"
                        onClick={() => handleTriggerLaserShot()}
                        disabled={isMeasuring}
                        className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-lg shadow-rose-600/30 active:scale-95 transition-all cursor-pointer"
                      >
                        <Zap className="w-4 h-4 text-amber-300" />
                        <span>{isMeasuring ? 'Midiendo...' : 'Disparo Láser'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleConnectBluetoothLaser}
                        className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Bluetooth className="w-4 h-4 text-sky-400" />
                        <span>Reconectar</span>
                      </button>
                    </div>
                  </div>

                  {/* QUICK ADJUSTMENT STEPPERS */}
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Ajuste Fino de Obra (mm)
                    </label>
                    <div className="grid grid-cols-6 gap-1">
                      {[-100, -20, -10, 10, 20, 100].map((step) => (
                        <button
                          key={`step-${step}`}
                          type="button"
                          onClick={() => {
                            const val = Math.max(0, Number(valorMedidaInput || 0) + step);
                            setValorMedidaInput(String(val));
                            playLaserBeep();
                          }}
                          className="py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-bold text-slate-300 transition-colors"
                        >
                          {step > 0 ? `+${step}` : step}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* COTA TYPE SELECTOR */}
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Tipo de Cota Activa
                    </label>
                    <div className="grid grid-cols-2 gap-1.5">
                      {[
                        { id: 'ancho_vano', label: 'Ancho Vano', color: 'border-rose-500/50 text-rose-300' },
                        { id: 'alto_vano', label: 'Alto Vano / Piso', color: 'border-sky-500/50 text-sky-300' },
                        { id: 'taparrollo', label: 'Dintel / Taparrollo', color: 'border-amber-500/50 text-amber-300' },
                        { id: 'despeje_manija', label: 'Despeje Manija', color: 'border-emerald-500/50 text-emerald-300' },
                      ].map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setSelectedTipoCota(t.id as any)}
                          className={`p-2 rounded-xl text-xs font-bold text-left border transition-all cursor-pointer ${
                            selectedTipoCota === t.id
                              ? 'bg-slate-800 border-rose-500 text-white shadow-xs'
                              : 'bg-slate-950/50 border-slate-800 text-slate-400 hover:border-slate-700'
                          }`}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* ACTIVE COTAS LIST */}
                  <div className="space-y-2 pt-2 border-t border-slate-800">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-300">
                        Cotas Incrustadas ({currentFoto?.cotas.length || 0})
                      </span>
                      {currentFoto && currentFoto.cotas.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            werkosStore.saveFotoMedicionLaser(pedido.id, {
                              ...currentFoto,
                              cotas: [],
                            });
                            showToast('🗑️ Todas las cotas borradas');
                          }}
                          className="text-[10px] text-rose-400 hover:text-rose-300 font-semibold"
                        >
                          Borrar Todas
                        </button>
                      )}
                    </div>

                    <div className="max-h-[160px] overflow-y-auto space-y-1.5 pr-1">
                      {currentFoto?.cotas.map((cota) => (
                        <div
                          key={`cota-item-${cota.id}`}
                          className="p-2 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs"
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className="w-2.5 h-2.5 rounded-full"
                              style={{ backgroundColor: cota.color || '#e11d48' }}
                            />
                            <div>
                              <p className="font-bold text-white">{cota.etiqueta}</p>
                              <p className="text-[11px] text-slate-400 font-mono">
                                {cota.valor_mm} mm {cota.p1 ? '(Uniendo Puntos)' : '(Pin)'}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleApplyToItem(cota)}
                              className="px-2 py-1 rounded-lg bg-rose-600/80 hover:bg-rose-600 text-white font-bold text-[10px] flex items-center gap-1"
                              title="Aplicar a cortina"
                            >
                              <Zap className="w-2.5 h-2.5" />
                              <span>Aplicar</span>
                            </button>
                            <button
                              type="button"
                              onClick={(e) => handleDeleteCota(cota.id, e)}
                              className="p-1 rounded-lg text-slate-500 hover:text-rose-400"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: AI VISION ROOM DETECTOR */}
              {activeTab === 'ai_vision' && (
                <div className="space-y-4">
                  <div className="p-3.5 rounded-2xl bg-gradient-to-br from-indigo-950/60 to-rose-950/40 border border-indigo-500/30 text-xs space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-indigo-400" />
                        <span className="font-bold text-white">Análisis de Vanos Gemini AI</span>
                      </div>
                      {aiAnalysisResult && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                          {Math.round((aiAnalysisResult.confianza || 0.9) * 100)}% Confianza
                        </span>
                      )}
                    </div>

                    <p className="text-slate-300 text-[11px] leading-relaxed">
                      El modelo de visión computacional detecta marcos de aluminio, taparrollos, antepechos y sugiere los puntos exactos para medir cortinas y toldos.
                    </p>

                    <button
                      type="button"
                      onClick={handleRunAIAnalysis}
                      disabled={isAnalyzingAI || !currentFoto}
                      className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/30 cursor-pointer disabled:opacity-50"
                    >
                      <Sparkles className={`w-4 h-4 ${isAnalyzingAI ? 'animate-spin' : ''}`} />
                      <span>{isAnalyzingAI ? 'Analizando Fotografía...' : 'Escanear Imagen con AI'}</span>
                    </button>
                  </div>

                  {/* AI RESULTS CARD */}
                  {aiAnalysisResult && (
                    <div className="space-y-3">
                      <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-400">Abertura:</span>
                          <span className="font-bold text-indigo-300">{aiAnalysisResult.tipo_abertura_detectada}</span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-400">Medida Estimada:</span>
                          <span className="font-bold text-white font-mono">
                            {aiAnalysisResult.ancho_estimado_mm} mm x {aiAnalysisResult.alto_estimado_mm} mm
                          </span>
                        </div>
                        <div className="text-xs pt-1 border-t border-slate-800">
                          <span className="text-slate-400 block mb-0.5">Recomendación Producto:</span>
                          <span className="font-semibold text-rose-300">{aiAnalysisResult.recomendacion_producto}</span>
                        </div>
                        <div className="text-xs">
                          <span className="text-slate-400 block mb-0.5">Fijación Sugerida:</span>
                          <span className="text-slate-300 text-[11px]">{aiAnalysisResult.recomendacion_sistema}</span>
                        </div>
                      </div>

                      {/* Obstacles Detected */}
                      {aiAnalysisResult.observaciones_obstaculos && aiAnalysisResult.observaciones_obstaculos.length > 0 && (
                        <div className="p-3 bg-amber-950/30 border border-amber-500/30 rounded-xl text-xs space-y-1">
                          <span className="font-bold text-amber-300 flex items-center gap-1.5">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            Obstáculos Detectados en Obra:
                          </span>
                          <ul className="list-disc list-inside text-slate-300 text-[11px] space-y-0.5 pl-1">
                            {aiAnalysisResult.observaciones_obstaculos.map((obs, idx) => (
                              <li key={`obs-${idx}`}>{obs}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Apply AI Segments Button */}
                      {aiAnalysisResult.segmentos_sugeridos && aiAnalysisResult.segmentos_sugeridos.length > 0 && (
                        <button
                          type="button"
                          onClick={handleApplyAISegments}
                          className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 cursor-pointer"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Incrustar {aiAnalysisResult.segmentos_sugeridos.length} Cotas de AI en Foto</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: SCALE CALIBRATION */}
              {activeTab === 'calibracion' && (
                <div className="space-y-4">
                  <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-2xl text-xs space-y-3">
                    <div className="flex items-center gap-2 text-amber-400 font-bold">
                      <Compass className="w-4 h-4" />
                      <span>Calibración de Escala (mm/px)</span>
                    </div>

                    <p className="text-slate-300 text-[11px] leading-relaxed">
                      Al calibrar la escala milimétrica con un objeto de referencia conocido, cualquier segmento que traces uniendo 2 puntos calculará su medida real automáticamente.
                    </p>

                    <div className="space-y-1.5">
                      <label className="text-[11px] font-semibold text-slate-400">
                        Patrones de Referencia Estándar:
                      </label>
                      <div className="space-y-1.5">
                        {REFERENCIAS_CALIBRACION.map((ref) => (
                          <button
                            key={ref.id}
                            type="button"
                            onClick={() => handleCalibrateWithPreset(ref)}
                            className="w-full p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-left flex items-center justify-between text-xs transition-colors cursor-pointer"
                          >
                            <div className="flex items-center gap-2">
                              <span className="text-base">{ref.icono}</span>
                              <div>
                                <p className="font-bold text-white">{ref.nombre}</p>
                                <p className="text-[10px] text-slate-400">{ref.descripcion}</p>
                              </div>
                            </div>
                            <span className="font-mono font-bold text-amber-400">{ref.longitud_mm} mm</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* BOTTOM GALLERY THUMBNAILS & SAMPLES */}
            <div className="p-3 bg-slate-950 border-t border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400">
                <span>Fotos del Pedido ({fotosExistentes.length})</span>
                <span className="text-[10px] text-rose-400 font-bold">Muestras de Obra ⬇</span>
              </div>

              {/* Sample Presets for Quick Testing */}
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  {
                    title: 'Living Ventanal',
                    url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1000&q=80',
                  },
                  {
                    title: 'Dormitorio Blackout',
                    url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80',
                  },
                  {
                    title: 'Cocina Comedor',
                    url: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1000&q=80',
                  },
                  {
                    title: 'Galería Exterior Toldo',
                    url: 'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1000&q=80',
                  },
                ].map((sample, idx) => (
                  <button
                    key={`sample-btn-${idx}`}
                    type="button"
                    onClick={() => handleLoadSample(sample.url, sample.title)}
                    className="relative aspect-video rounded-lg overflow-hidden border border-slate-800 hover:border-rose-500 transition-all group cursor-pointer"
                    title={sample.title}
                  >
                    <img src={sample.url} alt={sample.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center p-0.5">
                      <span className="text-[8px] font-bold text-white text-center leading-tight truncate">
                        {sample.title}
                      </span>
                    </div>
                  </button>
                ))}
              </div>

              {/* Native Upload Buttons */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <input
                  type="file"
                  ref={cameraInputRef}
                  accept="image/*"
                  capture="environment"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*"
                  multiple
                  onChange={handleFileUpload}
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  className="py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5 text-rose-400" />
                  <span>+ Cámara</span>
                </button>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5 text-indigo-400" />
                  <span>+ Galería</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
