import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  PenTool,
  AlertTriangle,
  Eraser,
  Undo2,
  Redo2,
  Trash2,
  Save,
  Check,
  Tag,
  Palette,
  Sparkles,
  Type,
  Plus,
  Minus,
  RotateCcw,
  Info,
  Ruler,
  Maximize2,
  ArrowRight,
  Eye,
  EyeOff,
  Move,
  History,
  Sliders,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
} from 'lucide-react';
import { Pedido, PedidoItem, FotoMedicionLaser } from '../../types/werkos';
import { werkosStore } from '../../services/store';
import { triggerLaserHapticFeedback } from '../../services/hapticAudio';
import { GeminiVisionWallAnalysisResult } from '../../services/aiRoomMeasurementService';

export interface ObstacleAnnotation {
  id: string;
  x: number; // percentage 0-100
  y: number; // percentage 0-100
  tipo: string;
  descripcion: string;
  color?: string;
  distanciaRelativa?: {
    alBordeMasCercanoMm: number;
    direccion: 'izquierda' | 'derecha' | 'arriba' | 'abajo' | 'interior';
    distanciaIzquierdaMm: number;
    distanciaDerechaMm: number;
    distanciaDintelMm: number;
    distanciaAntepechoMm: number;
    textoResumen: string;
  };
}

export interface VanoBoundingBox {
  leftPercent: number;
  topPercent: number;
  widthPercent: number;
  heightPercent: number;
}

export interface EditorHistoryStep {
  id: string;
  obstacles: ObstacleAnnotation[];
  canvasSnapshot?: ImageData;
  description: string;
  timestamp: Date;
}

interface EditorAnotacionesObstaculosModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string;
  pedido: Pedido | null;
  item: PedidoItem | null;
  detectedObstacles?: string[];
  aiAnalysisResult?: GeminiVisionWallAnalysisResult | null;
  onSave?: (annotatedImageUrl: string, obstacles: ObstacleAnnotation[]) => void;
}

const OBSTACLE_PRESETS = [
  { label: 'Enchufe / Llave Luz', color: '#eab308', desc: 'Caja eléctrica cercana al lateral de cortina' },
  { label: 'Manija / Picaporte', color: '#f59e0b', desc: 'Saliente de manija que interfiere con caída de tela' },
  { label: 'Caja Persiana / Taparrollo', color: '#ef4444', desc: 'Taparrollo saliente requiere soporte escuadra' },
  { label: 'Zócalo / Moldura', color: '#8b5cf6', desc: 'Moldura perimetral en pared o piso' },
  { label: 'Aire Acondicionado', color: '#06b6d4', desc: 'Equipo Split o conducto cercano al vano' },
  { label: 'Radiador / Calefactor', color: '#f97316', desc: 'Calefactor bajo ventana - requiere margen extra' },
  { label: 'Viga / Columna', color: '#ec4899', desc: 'Columna saliente lateral' },
];

const COLOR_PALETTE = [
  { name: 'Rojo Obstáculo', hex: '#ef4444' },
  { name: 'Ámbar Advertencia', hex: '#f59e0b' },
  { name: 'Amarillo Resaltador', hex: '#eab308' },
  { name: 'Verde OK', hex: '#10b981' },
  { name: 'Cian Cota', hex: '#06b6d4' },
  { name: 'Violeta Especial', hex: '#8b5cf6' },
  { name: 'Blanco Tiza', hex: '#ffffff' },
];

/**
 * Calculates the relative physical distance in millimeters between an obstacle point
 * and the opening (vano) borders, based on known opening dimensions (ancho_mm and alto_mm).
 */
export function calculateObstacleRelativeToVano(
  obsXPercent: number,
  obsYPercent: number,
  vanoBox: VanoBoundingBox,
  anchoVanoMm: number,
  altoVanoMm: number
) {
  // Scaling factors: mm per percentage point in X and Y based on vano
  const mmPerPercentX = anchoVanoMm / Math.max(1, vanoBox.widthPercent);
  const mmPerPercentY = altoVanoMm / Math.max(1, vanoBox.heightPercent);

  const vanoLeft = vanoBox.leftPercent;
  const vanoRight = vanoBox.leftPercent + vanoBox.widthPercent;
  const vanoTop = vanoBox.topPercent;
  const vanoBottom = vanoBox.topPercent + vanoBox.heightPercent;

  // Signed distance to left border: positive means left of vano, negative means inside
  const distIzqMm = Math.round((vanoLeft - obsXPercent) * mmPerPercentX);
  // Signed distance to right border: positive means right of vano
  const distDerMm = Math.round((obsXPercent - vanoRight) * mmPerPercentX);
  // Signed distance to top (dintel): positive means above vano
  const distDintelMm = Math.round((vanoTop - obsYPercent) * mmPerPercentY);
  // Signed distance to bottom (antepecho): positive means below vano
  const distAntepechoMm = Math.round((obsYPercent - vanoBottom) * mmPerPercentY);

  let direccion: 'izquierda' | 'derecha' | 'arriba' | 'abajo' | 'interior' = 'interior';
  let alBordeMasCercanoMm = 0;
  let textoResumen = '';

  if (obsXPercent < vanoLeft) {
    direccion = 'izquierda';
    alBordeMasCercanoMm = Math.abs(distIzqMm);
    textoResumen = `A ${alBordeMasCercanoMm} mm del lateral izquierdo`;
  } else if (obsXPercent > vanoRight) {
    direccion = 'derecha';
    alBordeMasCercanoMm = Math.abs(distDerMm);
    textoResumen = `A ${alBordeMasCercanoMm} mm del lateral derecho`;
  } else if (obsYPercent < vanoTop) {
    direccion = 'arriba';
    alBordeMasCercanoMm = Math.abs(distDintelMm);
    textoResumen = `A ${alBordeMasCercanoMm} mm sobre el dintel`;
  } else if (obsYPercent > vanoBottom) {
    direccion = 'abajo';
    alBordeMasCercanoMm = Math.abs(distAntepechoMm);
    textoResumen = `A ${alBordeMasCercanoMm} mm bajo el antepecho`;
  } else {
    direccion = 'interior';
    // Find closest inner edge
    const distToLeft = Math.round((obsXPercent - vanoLeft) * mmPerPercentX);
    const distToRight = Math.round((vanoRight - obsXPercent) * mmPerPercentX);
    const distToTop = Math.round((obsYPercent - vanoTop) * mmPerPercentY);
    const distToBottom = Math.round((vanoBottom - obsYPercent) * mmPerPercentY);
    alBordeMasCercanoMm = Math.min(distToLeft, distToRight, distToTop, distToBottom);
    textoResumen = `Dentro del vano (a ${alBordeMasCercanoMm} mm del marco)`;
  }

  return {
    alBordeMasCercanoMm,
    direccion,
    distanciaIzquierdaMm: distIzqMm,
    distanciaDerechaMm: distDerMm,
    distanciaDintelMm: distDintelMm,
    distanciaAntepechoMm: distAntepechoMm,
    textoResumen,
  };
}

export const EditorAnotacionesObstaculosModal: React.FC<EditorAnotacionesObstaculosModalProps> = ({
  isOpen,
  onClose,
  imageUrl,
  pedido,
  item,
  detectedObstacles = [],
  aiAnalysisResult,
  onSave,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [activeTool, setActiveTool] = useState<'draw' | 'obstacle' | 'text' | 'eraser'>('obstacle');
  const [brushColor, setBrushColor] = useState<string>('#eab308');
  const [brushSize, setBrushSize] = useState<number>(4);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [obstacles, setObstacles] = useState<ObstacleAnnotation[]>([]);
  const [selectedPreset, setSelectedPreset] = useState<string>(OBSTACLE_PRESETS[0].label);
  const [customText, setCustomText] = useState<string>('');
  const [savedToast, setSavedToast] = useState<boolean>(false);
  const [showVanoBox, setShowVanoBox] = useState<boolean>(true);
  const [showDistanceTags, setShowDistanceTags] = useState<boolean>(true);

  // Selected obstacle for precision tuning / calibration
  const [selectedObsId, setSelectedObsId] = useState<string | null>(null);
  const [showHistoryModal, setShowHistoryModal] = useState<boolean>(false);

  // Unified History & Undo/Redo Engine
  const [historyStack, setHistoryStack] = useState<EditorHistoryStep[]>([]);
  const [redoStack, setRedoStack] = useState<EditorHistoryStep[]>([]);
  const [actionFeedbackToast, setActionFeedbackToast] = useState<{ message: string; type: 'undo' | 'redo' | 'action' } | null>(null);

  // Dragging state
  const [draggingObsId, setDraggingObsId] = useState<string | null>(null);
  const dragStartInfoRef = useRef<{
    id: string;
    origX: number;
    origY: number;
    initialObstacles: ObstacleAnnotation[];
  } | null>(null);

  // Vano bounding box in percentage of the image (computed from AI analysis or sensible default centered in frame)
  const vanoBox: VanoBoundingBox = {
    leftPercent: 25,
    topPercent: 20,
    widthPercent: 50,
    heightPercent: 60,
  };

  const anchoVanoMm = item?.detalle_tecnico.ancho_mm || aiAnalysisResult?.ancho_mm || 2400;
  const altoVanoMm = item?.detalle_tecnico.alto_mm || aiAnalysisResult?.alto_mm || 2100;

  // Helper to capture current canvas snapshot
  const getCanvasSnapshot = (): ImageData | undefined => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;
    return ctx.getImageData(0, 0, canvas.width, canvas.height);
  };

  // Helper to push history step
  const pushHistoryStep = useCallback((description: string, prevObstacles?: ObstacleAnnotation[]) => {
    const currentObstacles = prevObstacles || obstacles;
    const currentSnapshot = getCanvasSnapshot();

    const newStep: EditorHistoryStep = {
      id: `step-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      obstacles: JSON.parse(JSON.stringify(currentObstacles)),
      canvasSnapshot: currentSnapshot,
      description,
      timestamp: new Date(),
    };

    setHistoryStack((prev) => [...prev.slice(-25), newStep]);
    setRedoStack([]); // clear redo stack on new action
  }, [obstacles]);

  // Toast feedback helper
  const showFeedback = (message: string, type: 'undo' | 'redo' | 'action') => {
    setActionFeedbackToast({ message, type });
    setTimeout(() => {
      setActionFeedbackToast((curr) => (curr?.message === message ? null : curr));
    }, 2800);
  };

  // Undo Handler
  const handleUndo = useCallback(() => {
    if (historyStack.length === 0) return;

    const previousStep = historyStack[historyStack.length - 1];
    const currentSnapshot = getCanvasSnapshot();

    // Prepare redo step
    const redoStep: EditorHistoryStep = {
      id: `redo-${Date.now()}`,
      obstacles: JSON.parse(JSON.stringify(obstacles)),
      canvasSnapshot: currentSnapshot,
      description: previousStep.description,
      timestamp: new Date(),
    };

    // Restore previous obstacles and canvas
    setObstacles(previousStep.obstacles);
    if (previousStep.canvasSnapshot && canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        ctx.putImageData(previousStep.canvasSnapshot, 0, 0);
      }
    }

    setHistoryStack((prev) => prev.slice(0, -1));
    setRedoStack((prev) => [...prev, redoStep]);

    triggerLaserHapticFeedback();
    showFeedback(`↺ Deshecho: ${previousStep.description}`, 'undo');
  }, [historyStack, obstacles]);

  // Redo Handler
  const handleRedo = useCallback(() => {
    if (redoStack.length === 0) return;

    const nextStep = redoStack[redoStack.length - 1];
    const currentSnapshot = getCanvasSnapshot();

    const historyStep: EditorHistoryStep = {
      id: `step-${Date.now()}`,
      obstacles: JSON.parse(JSON.stringify(obstacles)),
      canvasSnapshot: currentSnapshot,
      description: nextStep.description,
      timestamp: new Date(),
    };

    setObstacles(nextStep.obstacles);
    if (nextStep.canvasSnapshot && canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        ctx.putImageData(nextStep.canvasSnapshot, 0, 0);
      }
    }

    setRedoStack((prev) => prev.slice(0, -1));
    setHistoryStack((prev) => [...prev, historyStep]);

    triggerLaserHapticFeedback();
    showFeedback(`↻ Rehecho: ${nextStep.description}`, 'redo');
  }, [redoStack, obstacles]);

  // Keyboard shortcut listener (Ctrl+Z, Cmd+Z, Ctrl+Y, Cmd+Shift+Z)
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Avoid triggering when user is typing in an input
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) {
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          handleRedo();
        } else {
          handleUndo();
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, handleUndo, handleRedo]);

  // Initialize canvas with photo
  useEffect(() => {
    if (!isOpen || !imageUrl) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const containerWidth = containerRef.current ? containerRef.current.clientWidth : 600;
      const targetWidth = Math.min(containerWidth, 800);
      const targetHeight = (img.naturalHeight / img.naturalWidth) * targetWidth;

      canvas.width = targetWidth;
      canvas.height = targetHeight;

      ctx.clearRect(0, 0, targetWidth, targetHeight);
      ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
    };
    img.src = imageUrl;

    // Pre-populate obstacles with relative distance calculation if provided from AI analysis
    if (detectedObstacles.length > 0 && obstacles.length === 0) {
      const initialObs: ObstacleAnnotation[] = detectedObstacles.map((obs, idx) => {
        // Place left or right of the opening box
        const xPos = idx % 2 === 0 ? 14 + (idx * 3) : 82 - (idx * 2);
        const yPos = 45 + (idx * 12);
        const rel = calculateObstacleRelativeToVano(xPos, yPos, vanoBox, anchoVanoMm, altoVanoMm);
        return {
          id: `obs-detected-${idx}-${Date.now()}`,
          x: xPos,
          y: yPos,
          tipo: obs,
          descripcion: `Obstáculo detectado: ${obs}`,
          color: obs.toLowerCase().includes('enchufe') || obs.toLowerCase().includes('luz') ? '#eab308' : '#ef4444',
          distanciaRelativa: rel,
        };
      });
      setObstacles(initialObs);
    }
  }, [isOpen, imageUrl]);

  if (!isOpen) return null;

  const handleClearDrawing = () => {
    if (obstacles.length === 0 && historyStack.length === 0) return;
    pushHistoryStep('Limpiar todas las anotaciones');

    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        };
        img.src = imageUrl;
      }
    }

    setObstacles([]);
    setSelectedObsId(null);
    showFeedback('Se limpió el lienzo (Deshacer con Ctrl+Z)', 'action');
  };

  // Coordinates helper
  const getCanvasCoordinates = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0, percentX: 0, percentY: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    let clientX = 0;
    let clientY = 0;

    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
      percentX: ((clientX - rect.left) / rect.width) * 100,
      percentY: ((clientY - rect.top) / rect.height) * 100,
    };
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (draggingObsId) return;

    const coords = getCanvasCoordinates(e);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (activeTool === 'obstacle') {
      const preset = OBSTACLE_PRESETS.find((p) => p.label === selectedPreset) || OBSTACLE_PRESETS[0];
      const targetX = Math.max(5, Math.min(95, coords.percentX));
      const targetY = Math.max(5, Math.min(95, coords.percentY));

      // Calculate relative distance to vano in millimeters
      const distRelativa = calculateObstacleRelativeToVano(
        targetX,
        targetY,
        vanoBox,
        anchoVanoMm,
        altoVanoMm
      );

      const newObs: ObstacleAnnotation = {
        id: `obs-${Date.now()}`,
        x: targetX,
        y: targetY,
        tipo: preset.label,
        descripcion: customText || preset.desc,
        color: brushColor || preset.color,
        distanciaRelativa: distRelativa,
      };

      pushHistoryStep(`Añadir obstáculo ${preset.label}`);
      setObstacles((prev) => [...prev, newObs]);
      setSelectedObsId(newObs.id);
      triggerLaserHapticFeedback();
      showFeedback(`Obstáculo añadido: ${preset.label}`, 'action');
      return;
    }

    if (activeTool === 'text') {
      if (!customText.trim()) return;
      pushHistoryStep(`Texto: "${customText}"`);
      ctx.font = `bold ${brushSize * 4 + 14}px system-ui, sans-serif`;
      ctx.fillStyle = brushColor;
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 3;
      ctx.strokeText(customText, coords.x, coords.y);
      ctx.fillText(customText, coords.x, coords.y);
      setCustomText('');
      return;
    }

    if (activeTool === 'draw' || activeTool === 'eraser') {
      pushHistoryStep(activeTool === 'draw' ? 'Trazo de lápiz' : 'Borrado de trazo');
      setIsDrawing(true);
      ctx.beginPath();
      ctx.moveTo(coords.x, coords.y);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (activeTool === 'eraser') {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.lineWidth = brushSize * 4;
      } else {
        ctx.globalCompositeOperation = 'source-over';
        ctx.strokeStyle = brushColor;
        ctx.lineWidth = brushSize;
      }
    }
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const coords = getCanvasCoordinates(e);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.lineTo(coords.x, coords.y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.closePath();
    ctx.globalCompositeOperation = 'source-over';
  };

  const handleRemoveObstacle = (id: string) => {
    const targetObs = obstacles.find((o) => o.id === id);
    pushHistoryStep(`Eliminar obstáculo ${targetObs?.tipo || ''}`);
    setObstacles((prev) => prev.filter((o) => o.id !== id));
    if (selectedObsId === id) setSelectedObsId(null);
    showFeedback('Obstáculo eliminado (Deshacer con Ctrl+Z)', 'action');
  };

  // Precision Nudge / Adjustment
  const handleNudgeObstacle = (id: string, deltaXPercent: number, deltaYPercent: number, directionName: string) => {
    const obs = obstacles.find((o) => o.id === id);
    if (!obs) return;

    pushHistoryStep(`Mover ${obs.tipo} hacia ${directionName}`);

    setObstacles((prev) =>
      prev.map((o) => {
        if (o.id !== id) return o;
        const newX = Math.max(2, Math.min(98, o.x + deltaXPercent));
        const newY = Math.max(2, Math.min(98, o.y + deltaYPercent));
        const rel = calculateObstacleRelativeToVano(newX, newY, vanoBox, anchoVanoMm, altoVanoMm);
        return {
          ...o,
          x: newX,
          y: newY,
          distanciaRelativa: rel,
        };
      })
    );

    triggerLaserHapticFeedback();
  };

  // Manual Distance Calibration in exact Millimeters
  const handleSetExactDistanceMm = (id: string, targetMm: number) => {
    const obs = obstacles.find((o) => o.id === id);
    if (!obs || !obs.distanciaRelativa) return;

    pushHistoryStep(`Ajuste métrico a ${targetMm} mm (${obs.tipo})`);

    const mmPerPercentX = anchoVanoMm / Math.max(1, vanoBox.widthPercent);
    const mmPerPercentY = altoVanoMm / Math.max(1, vanoBox.heightPercent);

    let newX = obs.x;
    let newY = obs.y;

    if (obs.distanciaRelativa.direccion === 'izquierda') {
      newX = vanoBox.leftPercent - targetMm / mmPerPercentX;
    } else if (obs.distanciaRelativa.direccion === 'derecha') {
      newX = vanoBox.leftPercent + vanoBox.widthPercent + targetMm / mmPerPercentX;
    } else if (obs.distanciaRelativa.direccion === 'arriba') {
      newY = vanoBox.topPercent - targetMm / mmPerPercentY;
    } else if (obs.distanciaRelativa.direccion === 'abajo') {
      newY = vanoBox.topPercent + vanoBox.heightPercent + targetMm / mmPerPercentY;
    }

    newX = Math.max(2, Math.min(98, newX));
    newY = Math.max(2, Math.min(98, newY));

    const rel = calculateObstacleRelativeToVano(newX, newY, vanoBox, anchoVanoMm, altoVanoMm);

    setObstacles((prev) =>
      prev.map((o) => (o.id === id ? { ...o, x: newX, y: newY, distanciaRelativa: rel } : o))
    );

    triggerLaserHapticFeedback();
    showFeedback(`Cota calibrada a ${targetMm} mm`, 'action');
  };

  // Dragging handlers for obstacles
  const handleStartDragObstacle = (e: React.MouseEvent | React.TouchEvent, obs: ObstacleAnnotation) => {
    e.stopPropagation();
    setSelectedObsId(obs.id);
    setDraggingObsId(obs.id);

    dragStartInfoRef.current = {
      id: obs.id,
      origX: obs.x,
      origY: obs.y,
      initialObstacles: JSON.parse(JSON.stringify(obstacles)),
    };

    const handlePointerMove = (moveEvent: MouseEvent | TouchEvent) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();

      let clientX = 0;
      let clientY = 0;
      if ('touches' in moveEvent) {
        clientX = moveEvent.touches[0].clientX;
        clientY = moveEvent.touches[0].clientY;
      } else {
        clientX = moveEvent.clientX;
        clientY = moveEvent.clientY;
      }

      const percentX = Math.max(2, Math.min(98, ((clientX - rect.left) / rect.width) * 100));
      const percentY = Math.max(2, Math.min(98, ((clientY - rect.top) / rect.height) * 100));

      const rel = calculateObstacleRelativeToVano(percentX, percentY, vanoBox, anchoVanoMm, altoVanoMm);

      setObstacles((prev) =>
        prev.map((o) => (o.id === obs.id ? { ...o, x: percentX, y: percentY, distanciaRelativa: rel } : o))
      );
    };

    const handlePointerUp = () => {
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('mouseup', handlePointerUp);
      window.removeEventListener('touchmove', handlePointerMove);
      window.removeEventListener('touchend', handlePointerUp);

      setDraggingObsId(null);

      if (dragStartInfoRef.current) {
        const start = dragStartInfoRef.current;
        const currentObs = obstacles.find((o) => o.id === obs.id);
        if (currentObs && (Math.abs(currentObs.x - start.origX) > 0.4 || Math.abs(currentObs.y - start.origY) > 0.4)) {
          const newStep: EditorHistoryStep = {
            id: `step-${Date.now()}`,
            obstacles: start.initialObstacles,
            canvasSnapshot: getCanvasSnapshot(),
            description: `Mover posición de ${obs.tipo}`,
            timestamp: new Date(),
          };
          setHistoryStack((prev) => [...prev.slice(-25), newStep]);
          setRedoStack([]);
          triggerLaserHapticFeedback();
          showFeedback(`Posición de ${obs.tipo} reubicada`, 'action');
        }
        dragStartInfoRef.current = null;
      }
    };

    window.addEventListener('mousemove', handlePointerMove);
    window.addEventListener('mouseup', handlePointerUp);
    window.addEventListener('touchmove', handlePointerMove, { passive: false });
    window.addEventListener('touchend', handlePointerUp);
  };

  const handleSaveAll = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Draw vano boundary guideline on image
    if (showVanoBox) {
      const vx = (vanoBox.leftPercent / 100) * canvas.width;
      const vy = (vanoBox.topPercent / 100) * canvas.height;
      const vw = (vanoBox.widthPercent / 100) * canvas.width;
      const vh = (vanoBox.heightPercent / 100) * canvas.height;

      ctx.save();
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.8)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(vx, vy, vw, vh);

      // Label vano dimensions
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(30, 58, 138, 0.85)';
      ctx.roundRect(vx + vw / 2 - 60, vy - 24, 120, 20, 4);
      ctx.fill();
      ctx.fillStyle = '#93c5fd';
      ctx.font = 'bold 11px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText(`Vano: ${anchoVanoMm} × ${altoVanoMm} mm`, vx + vw / 2, vy - 10);
      ctx.restore();
    }

    // Render obstacle badges and relative distance dimension lines onto the canvas
    obstacles.forEach((obs) => {
      const posX = (obs.x / 100) * canvas.width;
      const posY = (obs.y / 100) * canvas.height;

      ctx.save();

      // Draw relative distance guide line to closest vano border if available
      if (obs.distanciaRelativa && showDistanceTags) {
        const vanoLeftPx = (vanoBox.leftPercent / 100) * canvas.width;
        const vanoRightPx = ((vanoBox.leftPercent + vanoBox.widthPercent) / 100) * canvas.width;

        let targetX = posX;
        let targetY = posY;

        if (obs.distanciaRelativa.direccion === 'izquierda') {
          targetX = vanoLeftPx;
        } else if (obs.distanciaRelativa.direccion === 'derecha') {
          targetX = vanoRightPx;
        }

        // Draw dotted dimension line
        ctx.strokeStyle = obs.color || '#eab308';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(posX, posY);
        ctx.lineTo(targetX, targetY);
        ctx.stroke();
        ctx.setLineDash([]);

        // Small end tick
        ctx.beginPath();
        ctx.moveTo(targetX, targetY - 6);
        ctx.lineTo(targetX, targetY + 6);
        ctx.stroke();

        // Distance text badge in center of line
        const midX = (posX + targetX) / 2;
        const midY = (posY + targetY) / 2 - 8;
        const distText = `↔ ${obs.distanciaRelativa.alBordeMasCercanoMm} mm`;
        ctx.font = 'bold 10px monospace';
        const tw = ctx.measureText(distText).width;

        ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
        ctx.roundRect(midX - tw / 2 - 4, midY - 8, tw + 8, 16, 3);
        ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(distText, midX, midY);
      }

      // Draw obstacle icon badge
      ctx.fillStyle = obs.color || '#ef4444';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(posX, posY, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 13px system-ui';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('!', posX, posY);

      // Label background
      const text = obs.tipo;
      ctx.font = 'bold 11px system-ui';
      const textWidth = ctx.measureText(text).width;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.roundRect(posX + 16, posY - 9, textWidth + 12, 18, 4);
      ctx.fill();
      ctx.strokeStyle = obs.color || '#ef4444';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Label text
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, posX + 22, posY);
      ctx.restore();
    });

    const finalDataUrl = canvas.toDataURL('image/jpeg', 0.92);

    if (item) {
      werkosStore.addFotoToItem(item.id, finalDataUrl);
    }

    if (pedido && item) {
      const obstacleNotes = obstacles
        .map((o) => `${o.tipo} (${o.distanciaRelativa?.textoResumen || 'marcado'})`)
        .join('; ');

      const laserFoto: FotoMedicionLaser = {
        id: `foto-annotated-${Date.now()}`,
        pedido_id: pedido.id,
        item_id: item.id,
        ambiente_nombre: item.ambiente,
        imagen_url: finalDataUrl,
        origen: 'ia_medidor',
        cotas: [
          {
            id: `cota-w-${Date.now()}`,
            tipo: 'ancho_vano',
            valor_mm: anchoVanoMm,
            posX: 50,
            posY: 35,
            etiqueta: `Vano Ancho (${anchoVanoMm}mm)`,
          },
          {
            id: `cota-h-${Date.now()}`,
            tipo: 'alto_vano',
            valor_mm: altoVanoMm,
            posX: 22,
            posY: 50,
            etiqueta: `Vano Alto (${altoVanoMm}mm)`,
          },
        ],
        notas: `Obstáculos e interferencias: ${obstacleNotes || 'Dibujo técnico'}`,
        creado_at: new Date().toISOString(),
      };
      werkosStore.saveFotoMedicionLaser(pedido.id, laserFoto);
    }

    if (onSave) {
      onSave(finalDataUrl, obstacles);
    }

    triggerLaserHapticFeedback();
    setSavedToast(true);
    setTimeout(() => {
      setSavedToast(false);
      onClose();
    }, 1200);
  };

  const selectedObs = obstacles.find((o) => o.id === selectedObsId);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-4xl max-h-[96vh] flex flex-col shadow-2xl overflow-hidden text-white animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-3.5 sm:p-4 border-b border-slate-800 bg-slate-950 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-purple-600/20 text-purple-400 border border-purple-500/30">
              <PenTool className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-black text-sm sm:text-base text-white tracking-tight">
                  Editor de Obstáculos y Distancias al Vano
                </h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  {item?.ambiente || 'Ambiente'}
                </span>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30">
                  Vano: {anchoVanoMm} × {altoVanoMm} mm
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Arrastra o ajusta con precisión cualquier obstáculo. Historial completo con Ctrl+Z para deshacer cambios.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toolbar */}
        <div className="p-3 bg-slate-950/90 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
          {/* Herramientas Principales */}
          <div className="flex items-center gap-1.5 bg-slate-900 p-1 rounded-xl border border-slate-800">
            <button
              type="button"
              onClick={() => setActiveTool('obstacle')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTool === 'obstacle'
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Obstáculo</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTool('draw')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTool === 'draw'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <PenTool className="w-3.5 h-3.5" />
              <span>Lápiz</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTool('text')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTool === 'text'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Type className="w-3.5 h-3.5" />
              <span>Texto</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTool('eraser')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTool === 'eraser'
                  ? 'bg-slate-700 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Eraser className="w-3.5 h-3.5" />
              <span>Goma</span>
            </button>
          </div>

          {/* Toggle de Cotas y Vano */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowVanoBox(!showVanoBox)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors flex items-center gap-1 cursor-pointer ${
                showVanoBox
                  ? 'bg-blue-950 text-blue-300 border-blue-500/40'
                  : 'bg-slate-800 text-slate-400 border-slate-700'
              }`}
            >
              <Ruler className="w-3 h-3" />
              <span>Marco Vano</span>
            </button>

            <button
              type="button"
              onClick={() => setShowDistanceTags(!showDistanceTags)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors flex items-center gap-1 cursor-pointer ${
                showDistanceTags
                  ? 'bg-amber-950 text-amber-300 border-amber-500/40'
                  : 'bg-slate-800 text-slate-400 border-slate-700'
              }`}
            >
              {showDistanceTags ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
              <span>Cotas Dinámicas</span>
            </button>
          </div>

          {/* Selector de Color */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 bg-slate-900 px-2 py-1 rounded-xl border border-slate-800">
              {COLOR_PALETTE.map((col) => (
                <button
                  key={col.hex}
                  type="button"
                  onClick={() => setBrushColor(col.hex)}
                  className={`w-5 h-5 rounded-full border transition-all cursor-pointer ${
                    brushColor === col.hex ? 'scale-125 ring-2 ring-white border-transparent' : 'border-slate-600'
                  }`}
                  style={{ backgroundColor: col.hex }}
                  title={col.name}
                />
              ))}
            </div>

            {/* Undo / Redo / History Buttons */}
            <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800">
              <button
                type="button"
                onClick={handleUndo}
                disabled={historyStack.length === 0}
                className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white disabled:opacity-30 transition-colors flex items-center gap-1 cursor-pointer text-xs font-bold"
                title="Deshacer última acción o cambio de posición (Ctrl+Z)"
              >
                <Undo2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Deshacer</span>
                {historyStack.length > 0 && (
                  <span className="text-[10px] px-1 rounded-full bg-slate-700 text-amber-300 font-mono">
                    {historyStack.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={handleRedo}
                disabled={redoStack.length === 0}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white disabled:opacity-30 transition-colors cursor-pointer"
                title="Rehacer (Ctrl+Y / Cmd+Shift+Z)"
              >
                <Redo2 className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setShowHistoryModal(!showHistoryModal)}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  showHistoryModal ? 'bg-amber-600 text-white' : 'bg-slate-800 text-slate-300 hover:text-white'
                }`}
                title="Ver registro de historial de cambios"
              >
                <History className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleClearDrawing}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-950/60 hover:text-rose-400 text-slate-300 transition-colors cursor-pointer"
              title="Borrar todo"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Sub-barra de Obstáculos si está activo */}
        {activeTool === 'obstacle' && (
          <div className="p-2.5 bg-amber-950/30 border-b border-amber-500/20 flex flex-wrap items-center justify-between gap-1.5">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] font-bold text-amber-300 flex items-center gap-1 shrink-0">
                <AlertTriangle className="w-3.5 h-3.5" />
                Tipo de obstáculo:
              </span>
              {OBSTACLE_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setSelectedPreset(preset.label);
                    setBrushColor(preset.color);
                  }}
                  className={`text-[10px] font-bold px-2 py-1 rounded-md border transition-all cursor-pointer ${
                    selectedPreset === preset.label
                      ? 'bg-amber-600 text-white border-amber-400 shadow-sm'
                      : 'bg-slate-900/80 text-slate-300 border-slate-700 hover:bg-slate-800'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 text-[11px] text-amber-200/80 bg-amber-900/30 px-2 py-0.5 rounded border border-amber-500/20">
              <Move className="w-3 h-3 text-amber-400" />
              <span>Arrastra cualquier obstáculo para reubicarlo</span>
            </div>
          </div>
        )}

        {/* Selected Obstacle Precision Calibration Drawer / Bar */}
        {selectedObs && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-indigo-950/90 border-b border-indigo-500/40 p-2 sm:px-4 flex flex-wrap items-center justify-between gap-2 text-xs"
          >
            <div className="flex items-center gap-2">
              <div
                className="w-3.5 h-3.5 rounded-full border border-white"
                style={{ backgroundColor: selectedObs.color || '#eab308' }}
              />
              <span className="font-bold text-white">
                Ajuste Fino: {selectedObs.tipo}
              </span>
              <span className="text-[11px] font-mono text-indigo-200 bg-indigo-900/70 px-2 py-0.5 rounded border border-indigo-400/30">
                {selectedObs.distanciaRelativa?.textoResumen || `${Math.round(selectedObs.x)}%, ${Math.round(selectedObs.y)}%`}
              </span>
            </div>

            {/* Quick Nudge micro-step buttons */}
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] text-indigo-300 font-bold hidden sm:inline">Desplazar:</span>
              <div className="flex items-center gap-0.5 bg-slate-900 p-0.5 rounded-lg border border-slate-700">
                <button
                  type="button"
                  onClick={() => handleNudgeObstacle(selectedObs.id, -0.8, 0, 'la izquierda')}
                  className="p-1 hover:bg-indigo-600 rounded text-slate-200 hover:text-white"
                  title="Mover a la izquierda (deshacer con Ctrl+Z)"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleNudgeObstacle(selectedObs.id, 0.8, 0, 'la derecha')}
                  className="p-1 hover:bg-indigo-600 rounded text-slate-200 hover:text-white"
                  title="Mover a la derecha (deshacer con Ctrl+Z)"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleNudgeObstacle(selectedObs.id, 0, -0.8, 'arriba')}
                  className="p-1 hover:bg-indigo-600 rounded text-slate-200 hover:text-white"
                  title="Mover arriba"
                >
                  <ChevronUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleNudgeObstacle(selectedObs.id, 0, 0.8, 'abajo')}
                  className="p-1 hover:bg-indigo-600 rounded text-slate-200 hover:text-white"
                  title="Mover abajo"
                >
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Quick mm presets */}
              {selectedObs.distanciaRelativa && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      handleSetExactDistanceMm(
                        selectedObs.id,
                        Math.max(10, (selectedObs.distanciaRelativa?.alBordeMasCercanoMm || 100) - 50)
                      )
                    }
                    className="px-1.5 py-0.5 bg-slate-900 hover:bg-indigo-700 text-[10px] font-mono font-bold rounded border border-slate-700"
                    title="Restar 50 mm al borde"
                  >
                    -50mm
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleSetExactDistanceMm(
                        selectedObs.id,
                        Math.max(10, (selectedObs.distanciaRelativa?.alBordeMasCercanoMm || 100) - 10)
                      )
                    }
                    className="px-1.5 py-0.5 bg-slate-900 hover:bg-indigo-700 text-[10px] font-mono font-bold rounded border border-slate-700"
                    title="Restar 10 mm al borde"
                  >
                    -10mm
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleSetExactDistanceMm(
                        selectedObs.id,
                        (selectedObs.distanciaRelativa?.alBordeMasCercanoMm || 100) + 10
                      )
                    }
                    className="px-1.5 py-0.5 bg-slate-900 hover:bg-indigo-700 text-[10px] font-mono font-bold rounded border border-slate-700"
                    title="Sumar 10 mm al borde"
                  >
                    +10mm
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleSetExactDistanceMm(
                        selectedObs.id,
                        (selectedObs.distanciaRelativa?.alBordeMasCercanoMm || 100) + 50
                      )
                    }
                    className="px-1.5 py-0.5 bg-slate-900 hover:bg-indigo-700 text-[10px] font-mono font-bold rounded border border-slate-700"
                    title="Sumar 50 mm al borde"
                  >
                    +50mm
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => setSelectedObsId(null)}
                className="text-slate-400 hover:text-white p-1"
                title="Cerrar calibrador fino"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        )}

        {/* Action / Undo Feedback Toast */}
        <AnimatePresence>
          {actionFeedbackToast && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              className="bg-amber-500 text-slate-950 font-black text-xs px-3 py-1.5 rounded-full shadow-xl border border-amber-300 absolute top-20 right-6 z-40 flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-950 animate-spin" style={{ animationDuration: '3s' }} />
              <span>{actionFeedbackToast.message}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Change History Drawer / Popover */}
        <AnimatePresence>
          {showHistoryModal && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-slate-900/95 border border-slate-700 rounded-xl p-3 shadow-2xl absolute top-28 right-6 z-40 w-72 max-h-72 overflow-y-auto text-xs"
            >
              <div className="flex items-center justify-between pb-2 border-b border-slate-800 mb-2">
                <span className="font-black text-white flex items-center gap-1.5">
                  <History className="w-3.5 h-3.5 text-amber-400" />
                  Historial de Cambios ({historyStack.length})
                </span>
                <button
                  type="button"
                  onClick={() => setShowHistoryModal(false)}
                  className="text-slate-400 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              {historyStack.length === 0 ? (
                <p className="text-slate-400 text-[11px] py-4 text-center">
                  Aún no hay acciones registradas. Realiza anotaciones o mueve obstáculos.
                </p>
              ) : (
                <div className="space-y-1.5">
                  {historyStack
                    .slice()
                    .reverse()
                    .map((step, idx) => (
                      <div
                        key={step.id}
                        className="p-1.5 rounded-lg bg-slate-800/80 border border-slate-700 flex items-center justify-between gap-1.5 text-[11px]"
                      >
                        <div className="truncate">
                          <span className="font-semibold text-slate-200 block truncate">{step.description}</span>
                          <span className="text-[9px] text-slate-400 font-mono">
                            {new Date(step.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                          </span>
                        </div>
                        {idx === 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              handleUndo();
                              setShowHistoryModal(false);
                            }}
                            className="px-2 py-0.5 rounded bg-amber-600 hover:bg-amber-500 text-white font-bold text-[10px] shrink-0"
                          >
                            Deshacer
                          </button>
                        )}
                      </div>
                    ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Banner de alerta con pulso animado de Framer Motion si hay obstáculos críticos (<150mm o interior) */}
        {obstacles.some(
          (o) =>
            o.distanciaRelativa &&
            (o.distanciaRelativa.direccion === 'interior' || o.distanciaRelativa.alBordeMasCercanoMm < 150)
        ) && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="bg-rose-950/90 border-b border-rose-500/50 px-3.5 py-2 flex items-center justify-between gap-2 text-xs"
          >
            <div className="flex items-center gap-2.5 text-rose-200">
              <motion.div
                animate={{ scale: [1, 1.3, 1] }}
                transition={{ repeat: Infinity, duration: 1.1, ease: 'easeInOut' }}
                className="p-1 rounded-full bg-rose-600 text-white shrink-0 shadow-md shadow-rose-900/60"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
              </motion.div>
              <div className="leading-tight">
                <span className="font-bold text-white">
                  Restricción Técnica: Obstáculo a distancia crítica (&lt;150 mm del marco)
                </span>
                <p className="text-[11px] text-rose-300">
                  La proximidad al vano puede colisionar con los soportes o la caída de la cortina. Arrastra el obstáculo o deshaz cambios con Ctrl+Z.
                </p>
              </div>
            </div>
            <motion.span
              animate={{ opacity: [0.6, 1, 0.6] }}
              transition={{ repeat: Infinity, duration: 1.4 }}
              className="hidden sm:inline-block text-[10px] uppercase tracking-wider font-mono font-black bg-rose-800 text-rose-100 px-2 py-0.5 rounded border border-rose-400 shrink-0"
            >
              ALERTA VISUAL
            </motion.span>
          </motion.div>
        )}

        {/* Main Canvas Area */}
        <div
          ref={containerRef}
          className="flex-1 overflow-auto bg-slate-950 p-2 sm:p-4 flex items-center justify-center relative min-h-[340px]"
        >
          <div className="relative inline-block border border-slate-800 rounded-xl overflow-hidden shadow-2xl">
            <canvas
              ref={canvasRef}
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
              onTouchStart={startDrawing}
              onTouchMove={draw}
              onTouchEnd={stopDrawing}
              className="touch-none cursor-crosshair max-w-full block bg-slate-900"
            />

            {/* Vano boundary overlay guide */}
            {showVanoBox && (
              <div
                style={{
                  left: `${vanoBox.leftPercent}%`,
                  top: `${vanoBox.topPercent}%`,
                  width: `${vanoBox.widthPercent}%`,
                  height: `${vanoBox.heightPercent}%`,
                }}
                className="absolute border-2 border-dashed border-blue-400/80 pointer-events-none rounded-sm bg-blue-500/5"
              >
                <div className="absolute -top-5 left-1/2 -translate-x-1/2 bg-blue-900/90 text-blue-200 text-[9px] font-bold px-2 py-0.5 rounded border border-blue-400/30 whitespace-nowrap shadow">
                  Vano: {anchoVanoMm} × {altoVanoMm} mm
                </div>
              </div>
            )}

            {/* Render interactive obstacle tags with Drag & Drop and dynamic relative distance badges */}
            {obstacles.map((obs) => {
              const rel = obs.distanciaRelativa;
              const isCritical = rel && (rel.direccion === 'interior' || rel.alBordeMasCercanoMm < 150);
              const isSelected = selectedObsId === obs.id;

              return (
                <div
                  key={obs.id}
                  style={{ left: `${obs.x}%`, top: `${obs.y}%` }}
                  onMouseDown={(e) => handleStartDragObstacle(e, obs)}
                  onTouchStart={(e) => handleStartDragObstacle(e, obs)}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedObsId(obs.id);
                  }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group z-20 select-none cursor-grab active:cursor-grabbing transition-transform ${
                    isSelected ? 'scale-110 z-30' : ''
                  }`}
                >
                  {/* Obstacle Icon with Framer Motion Pulse Warning */}
                  <div className="flex items-center gap-1.5">
                    <div className="relative flex items-center justify-center">
                      {/* Pulsing halo for critical proximity */}
                      {isCritical && (
                        <>
                          <motion.div
                            animate={{ scale: [1, 2.2, 2.6], opacity: [0.9, 0.3, 0] }}
                            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut' }}
                            className="absolute -inset-1 rounded-full bg-rose-500 pointer-events-none"
                          />
                          <motion.div
                            animate={{ scale: [1, 1.7, 2], opacity: [0.8, 0.4, 0] }}
                            transition={{ duration: 1.6, delay: 0.4, repeat: Infinity, ease: 'easeOut' }}
                            className="absolute -inset-1 rounded-full bg-amber-400 pointer-events-none"
                          />
                        </>
                      )}

                      <motion.div
                        animate={
                          isCritical
                            ? {
                                scale: [1, 1.2, 1],
                                boxShadow: [
                                  '0 0 0px rgba(244, 63, 94, 0)',
                                  '0 0 16px rgba(244, 63, 94, 0.9)',
                                  '0 0 0px rgba(244, 63, 94, 0)',
                                ],
                              }
                            : {}
                        }
                        transition={{ repeat: Infinity, duration: 1.2, ease: 'easeInOut' }}
                        className={`w-6 h-6 rounded-full flex items-center justify-center shadow-lg border-2 text-white font-black text-xs relative z-10 ${
                          isSelected ? 'border-amber-400 ring-2 ring-amber-300' : 'border-white'
                        } ${isCritical ? 'bg-rose-600' : ''}`}
                        style={{ backgroundColor: isCritical ? '#e11d48' : obs.color || '#eab308' }}
                        title={`${obs.descripcion} - Arrastra para reubicar`}
                      >
                        !
                      </motion.div>
                    </div>

                    <div
                      className={`text-white text-[10px] font-bold px-2 py-0.5 rounded-md border shadow-md flex items-center gap-1.5 ${
                        isCritical
                          ? 'bg-rose-950/95 border-rose-500/80 text-rose-100 shadow-rose-900/40'
                          : isSelected
                          ? 'bg-indigo-950/95 border-indigo-400 text-indigo-100 shadow-indigo-900/40 ring-1 ring-indigo-400'
                          : 'bg-slate-950/95 border-slate-700'
                      }`}
                    >
                      <span>{obs.tipo}</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveObstacle(obs.id);
                        }}
                        className="text-slate-400 hover:text-rose-400 p-0.5"
                        title="Eliminar obstáculo"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  {/* Dynamic Relative Distance Badge */}
                  {showDistanceTags && rel && (
                    <motion.div
                      animate={isCritical ? { scale: [1, 1.05, 1] } : {}}
                      transition={{ repeat: Infinity, duration: 1.4 }}
                      className={`mt-1 text-[9px] font-mono font-black px-1.5 py-0.5 rounded shadow-md border whitespace-nowrap flex items-center gap-1 ${
                        isCritical
                          ? 'bg-rose-600 text-white border-rose-300 shadow-rose-900/50'
                          : 'bg-amber-400 text-slate-950 border-amber-200'
                      }`}
                    >
                      <span>↔ {rel.alBordeMasCercanoMm} mm</span>
                      <span className={`text-[8px] font-sans font-bold ${isCritical ? 'text-rose-100' : 'opacity-85'}`}>
                        ({rel.direccion === 'izquierda' ? 'al marco izq' : rel.direccion === 'derecha' ? 'al marco der' : rel.direccion === 'arriba' ? 'al dintel' : rel.direccion === 'abajo' ? 'al antepecho' : 'dentro de vano'})
                      </span>
                    </motion.div>
                  )}

                  {/* Critical Warning Pill */}
                  {isCritical && (
                    <motion.div
                      initial={{ opacity: 0, y: 3 }}
                      animate={{ opacity: [0.85, 1, 0.85], scale: [0.96, 1.03, 0.96] }}
                      transition={{ repeat: Infinity, duration: 1.2 }}
                      className="mt-1 bg-amber-500 text-slate-950 font-black text-[8px] tracking-tight px-1.5 py-0.5 rounded-full border border-amber-200 shadow-lg flex items-center gap-1"
                    >
                      <AlertTriangle className="w-2.5 h-2.5 text-slate-950" />
                      <span>Interferencia (&lt;150mm)</span>
                    </motion.div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-3 sm:p-4 border-t border-slate-800 bg-slate-950 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Info className="w-4 h-4 text-purple-400 shrink-0" />
            <span>
              {obstacles.length} obstáculo(s) • Usa <kbd className="px-1 py-0.5 rounded bg-slate-800 border border-slate-700 text-[10px] font-mono text-slate-200">Ctrl+Z</kbd> para deshacer posiciones o cotas ajustadas.
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition-colors cursor-pointer"
            >
              Cancelar
            </button>

            <button
              type="button"
              onClick={handleSaveAll}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black text-xs flex items-center gap-2 shadow-lg shadow-purple-900/30 active:scale-95 transition-all cursor-pointer"
            >
              {savedToast ? (
                <>
                  <Check className="w-4 h-4 text-emerald-300" />
                  <span>¡Anotaciones y Cotas Guardadas!</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Guardar Anotaciones y Distancias</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

