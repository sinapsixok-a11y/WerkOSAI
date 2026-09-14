import React, { useState, useEffect, useRef } from 'react';
import {
  MapPin,
  Compass,
  Truck,
  Navigation,
  ExternalLink,
  Phone,
  MessageSquare,
  Clock,
  Battery,
  Zap,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  Search,
  Filter,
  Play,
  Pause,
  RotateCcw,
  User,
  Layers,
  Crosshair,
  Share2,
  ChevronRight,
  Sparkles,
  Calendar,
  Eye,
  SlidersHorizontal,
} from 'lucide-react';
import { werkosStore, calculateSLAEntrega } from '../../services/store';
import { Operario, Pedido, EstadoCampoTecnico } from '../../types/werkos';
import { OrderSlaPromesaModal } from '../pedidos/OrderSlaPromesaModal';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix default leaflet icons in bundler environments
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

export const SeguimientoCampoMap: React.FC = () => {
  const store = werkosStore.getState();
  const [operarios, setOperarios] = useState<Operario[]>(store.operarios);
  const [pedidos, setPedidos] = useState<Pedido[]>(store.pedidos);
  const [selectedOperarioId, setSelectedOperarioId] = useState<string | null>(null);
  const [selectedPedidoId, setSelectedPedidoId] = useState<string | null>(null);
  const [filterRole, setFilterRole] = useState<'todos' | 'medidores' | 'instaladores'>('todos');
  const [filterSla, setFilterSla] = useState<'todos' | 'en_riesgo' | 'vencidos'>('todos');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'tecnicos' | 'alertas_sla' | 'checkins'>('tecnicos');
  const [mapLayer, setMapLayer] = useState<'roadmap' | 'satellite' | 'dark'>('roadmap');
  
  // Real-time GPS Simulation / Live device toggle
  const [isSimulating, setIsSimulating] = useState(true);
  const [slaModalPedido, setSlaModalPedido] = useState<Pedido | null>(null);
  const [copiedLinkSuccess, setCopiedLinkSuccess] = useState<string | null>(null);

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const routePolylineRef = useRef<L.Polyline | null>(null);

  // Subscribe to store updates
  useEffect(() => {
    const unsubscribe = werkosStore.subscribe(() => {
      const state = werkosStore.getState();
      setOperarios([...state.operarios]);
      setPedidos([...state.pedidos]);
    });
    return () => unsubscribe();
  }, []);

  // Filter technicians
  const filteredOperarios = operarios.filter((op) => {
    if (!op.activo) return false;
    const isFieldTech = op.rol === 'instalador_medidor' || !!op.ubicacion_gps;
    if (!isFieldTech) return false;

    if (filterRole === 'medidores') {
      const isMedidor = op.nombre.toLowerCase().includes('medidor') || op.estado_campo === 'en_obra_medicion';
      if (!isMedidor) return false;
    } else if (filterRole === 'instaladores') {
      const isInstalador = op.nombre.toLowerCase().includes('instalador') || op.estado_campo === 'en_obra_instalacion';
      if (!isInstalador) return false;
    }

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      const matchName = op.nombre.toLowerCase().includes(term);
      const matchVehicle = (op.vehiculo_asignado || '').toLowerCase().includes(term);
      const matchOrder = (op.pedido_actual_numero || '').toLowerCase().includes(term);
      const matchClient = (op.pedido_actual_cliente || '').toLowerCase().includes(term);
      return matchName || matchVehicle || matchOrder || matchClient;
    }

    return true;
  });

  // Filter orders with SLA criteria
  const pedidosConSla = pedidos
    .filter((p) => p.estado_logistico !== 'finalizado')
    .map((p) => ({
      pedido: p,
      sla: calculateSLAEntrega(p),
    }))
    .filter(({ sla }) => {
      if (filterSla === 'en_riesgo') {
        return sla.estado_sla === 'alerta_urgente' || sla.estado_sla === 'vencido_critico';
      }
      if (filterSla === 'vencidos') {
        return sla.estado_sla === 'vencido_critico';
      }
      return true;
    });

  // SLA Stats
  const totalCriticos = pedidosConSla.filter((item) => item.sla.estado_sla === 'vencido_critico').length;
  const totalUrgentes = pedidosConSla.filter((item) => item.sla.estado_sla === 'alerta_urgente').length;
  const tecnicosEnRuta = filteredOperarios.filter((op) => op.estado_campo === 'en_viaje').length;
  const tecnicosEnObra = filteredOperarios.filter(
    (op) => op.estado_campo === 'en_obra_medicion' || op.estado_campo === 'en_obra_instalacion'
  ).length;

  // Initialize Map
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container) return;

    if (!mapInstanceRef.current) {
      try {
        if ((container as any)._leaflet_id) {
          delete (container as any)._leaflet_id;
        }

        const map = L.map(container, {
          center: [-34.545, -58.48],
          zoom: 11,
          zoomControl: false,
        });

        L.control.zoom({ position: 'bottomright' }).addTo(map);

        mapInstanceRef.current = map;
        markersLayerRef.current = L.layerGroup().addTo(map);
      } catch (err) {
        console.error('⚠️ Error al inicializar mapa Leaflet:', err);
        throw err;
      }
    }

    return () => {
      if (mapInstanceRef.current) {
        try {
          mapInstanceRef.current.off();
          mapInstanceRef.current.remove();
        } catch (e) {
          console.warn('Advertencia en cleanup de mapa:', e);
        } finally {
          mapInstanceRef.current = null;
          markersLayerRef.current = null;
        }
      }
      if (container && (container as any)._leaflet_id) {
        delete (container as any)._leaflet_id;
      }
    };
  }, []);

  // Update Map Tile Layer based on layer selection
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;

    // Clear existing tile layers
    map.eachLayer((layer) => {
      if (layer instanceof L.TileLayer) {
        map.removeLayer(layer);
      }
    });

    let tileUrl = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
    let attribution = '&copy; OpenStreetMap contributors | Google Maps Styled';

    if (mapLayer === 'satellite') {
      tileUrl = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
      attribution = '&copy; Esri, Maxar, Earthstar Geographics';
    } else if (mapLayer === 'dark') {
      tileUrl = 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';
    }

    L.tileLayer(tileUrl, {
      maxZoom: 19,
      attribution,
    }).addTo(map);
  }, [mapLayer]);

  // Update Markers on Map
  useEffect(() => {
    if (!mapInstanceRef.current || !markersLayerRef.current) return;
    const layer = markersLayerRef.current;
    layer.clearLayers();

    if (routePolylineRef.current) {
      mapInstanceRef.current.removeLayer(routePolylineRef.current);
      routePolylineRef.current = null;
    }

    // 1. Render Order Delivery & Measurement Pins
    pedidos.forEach((p) => {
      if (!p.coordenadas_gps || p.estado_logistico === 'finalizado') return;

      const sla = calculateSLAEntrega(p);
      const isSelected = selectedPedidoId === p.id;

      let pinColor = '#10b981'; // Emerald
      let label = '🟢 15d En Plazo';
      if (sla.estado_sla === 'vencido_critico') {
        pinColor = '#ef4444'; // Red
        label = `🔴 Vencido (-${Math.abs(sla.dias_restantes || 0)}d)`;
      } else if (sla.estado_sla === 'alerta_urgente') {
        pinColor = '#f59e0b'; // Amber
        label = `🟡 Vence pronto (${sla.dias_restantes}d)`;
      }

      const isRelevamiento = p.estado_logistico === 'relevamiento_pendiente' || p.estado_logistico === 'contacto_inicial';

      const customHtml = `
        <div class="relative flex flex-col items-center group cursor-pointer">
          <div class="px-2 py-0.5 rounded-full text-[10px] font-bold text-white shadow-md whitespace-nowrap mb-1" style="background-color: ${pinColor}">
            ${isRelevamiento ? '📐 Medición' : '🔧 Instalación'} • ${p.numero_orden}
          </div>
          <div class="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold shadow-lg border-2 border-white ${
            isSelected ? 'ring-4 ring-indigo-500 scale-125' : ''
          }" style="background-color: ${pinColor}">
            ${isRelevamiento ? '📐' : '🏠'}
          </div>
          <div class="w-2 h-2 rotate-45 -mt-1 shadow-xs" style="background-color: ${pinColor}"></div>
        </div>
      `;

      const customIcon = L.divIcon({
        html: customHtml,
        className: 'custom-dest-pin',
        iconSize: [80, 50],
        iconAnchor: [40, 50],
      });

      const marker = L.marker([p.coordenadas_gps.lat, p.coordenadas_gps.lng], { icon: customIcon });

      marker.bindPopup(`
        <div class="p-3 font-sans text-slate-800 max-w-xs">
          <div class="flex items-center justify-between border-b pb-1.5 mb-2">
            <span class="font-bold text-xs text-indigo-900">${p.numero_orden}</span>
            <span class="text-[10px] font-bold px-2 py-0.5 rounded-full text-white" style="background-color: ${pinColor}">
              ${sla.plazo_prometido_dias}d Prometidos
            </span>
          </div>
          <p class="font-bold text-sm text-slate-900 mb-0.5">${p.cliente?.nombre || 'Cliente'}</p>
          <p class="text-xs text-slate-600 mb-2">📍 ${p.direccion_obra}</p>
          <div class="bg-slate-50 p-2 rounded-lg text-xs space-y-1 mb-2 border border-slate-200">
            <div class="flex justify-between">
              <span class="text-slate-500">Fecha Límite:</span>
              <span class="font-bold text-slate-800">${sla.fecha_prometida_formateada}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-slate-500">Técnico Asignado:</span>
              <span class="font-semibold text-indigo-700">${p.instalador_nombre || 'Sin asignar'}</span>
            </div>
          </div>
          <div class="flex items-center space-x-1.5 pt-1">
            <a href="https://www.google.com/maps/dir/?api=1&destination=${p.coordenadas_gps.lat},${p.coordenadas_gps.lng}&travelmode=driving" 
               target="_blank" 
               class="flex-1 text-center bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold py-1.5 rounded-md">
               🚗 Google Maps
            </a>
            <a href="https://www.google.com/maps/search/?api=1&query=${p.coordenadas_gps.lat},${p.coordenadas_gps.lng}" 
               target="_blank" 
               class="flex-1 text-center bg-slate-700 hover:bg-slate-800 text-white text-[11px] font-bold py-1.5 rounded-md">
               🏢 Street View
            </a>
          </div>
        </div>
      `);

      marker.on('click', () => {
        setSelectedPedidoId(p.id);
      });

      marker.addTo(layer);
    });

    // 2. Render Field Technicians (Medidores e Instaladores)
    filteredOperarios.forEach((op) => {
      if (!op.ubicacion_gps) return;

      const isSelected = selectedOperarioId === op.id;
      const isMedidor = op.nombre.toLowerCase().includes('medidor');
      const isEnRuta = op.estado_campo === 'en_viaje';

      let stateBadge = '🟢 En Obra';
      let haloColor = 'rgba(16, 185, 129, 0.4)';
      let vehicleEmoji = '🚗';

      if (isEnRuta) {
        stateBadge = '🚗 En Ruta';
        haloColor = 'rgba(59, 130, 246, 0.5)';
        vehicleEmoji = op.vehiculo_asignado?.includes('Moto') ? '🛵' : '🚐';
      } else if (op.estado_campo === 'disponible_base') {
        stateBadge = '🏠 En Base';
        haloColor = 'rgba(100, 116, 139, 0.3)';
        vehicleEmoji = '🏢';
      }

      const customHtml = `
        <div class="relative flex flex-col items-center group cursor-pointer">
          <div class="px-2 py-0.5 rounded-full text-[10px] font-bold text-white shadow-md whitespace-nowrap mb-1 bg-slate-900 border border-white/40">
            ${vehicleEmoji} ${op.nombre.split(' ')[0]} • ${stateBadge} ${op.eta_minutos ? `(ETA ${op.eta_minutos}m)` : ''}
          </div>
          <div class="relative">
            <div class="absolute -inset-1.5 rounded-full animate-ping opacity-75" style="background-color: ${haloColor}"></div>
            <div class="w-10 h-10 rounded-full flex items-center justify-center text-white text-base font-bold shadow-xl border-2 border-white ${
              isSelected ? 'ring-4 ring-amber-400 scale-110' : ''
            }" style="background-color: ${op.avatar_color || '#2563eb'}">
              ${isMedidor ? '📐' : '🔧'}
            </div>
          </div>
          <div class="w-2.5 h-2.5 rotate-45 -mt-1 bg-slate-900 border-r border-b border-white/20"></div>
        </div>
      `;

      const customIcon = L.divIcon({
        html: customHtml,
        className: 'custom-tech-pin',
        iconSize: [120, 60],
        iconAnchor: [60, 60],
      });

      const marker = L.marker([op.ubicacion_gps.lat, op.ubicacion_gps.lng], { icon: customIcon });

      marker.bindPopup(`
        <div class="p-3 font-sans text-slate-800 max-w-xs">
          <div class="flex items-center space-x-2 border-b pb-2 mb-2">
            <div class="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold" style="background-color: ${op.avatar_color}">
              ${op.nombre.charAt(0)}
            </div>
            <div>
              <p class="font-bold text-xs text-slate-900 leading-tight">${op.nombre}</p>
              <p class="text-[10px] text-slate-500">${op.rol === 'instalador_medidor' ? 'Técnico de Campo (Medidor / Instalador)' : op.rol}</p>
            </div>
          </div>

          <div class="space-y-1 text-xs mb-3">
            <div class="flex justify-between">
              <span class="text-slate-500">Vehículo:</span>
              <span class="font-semibold text-slate-800">${op.vehiculo_asignado || 'Fiorino WerkOS'}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-slate-500">Batería & Velocidad:</span>
              <span class="font-bold text-emerald-700">⚡ ${op.ubicacion_gps.bateria_pct || 85}% • ${op.ubicacion_gps.velocidad_kmh || 0} km/h</span>
            </div>
            <div class="flex justify-between">
              <span class="text-slate-500">Destino Actual:</span>
              <span class="font-bold text-indigo-700">${op.pedido_actual_numero || 'Sin orden activa'}</span>
            </div>
            <p class="text-[11px] text-slate-600 italic mt-1">📍 ${op.ubicacion_gps.direccion_cercana || 'En recorrido'}</p>
          </div>

          <div class="grid grid-cols-2 gap-1.5">
            <a href="https://www.google.com/maps/dir/?api=1&destination=${op.ubicacion_gps.lat},${op.ubicacion_gps.lng}&travelmode=driving" 
               target="_blank" 
               class="text-center bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold py-1.5 rounded-md">
               🚗 Abrir GPS
            </a>
            <button onclick="window.dispatchEvent(new CustomEvent('werkos_share_gps', { detail: '${op.id}' }))"
               class="text-center bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold py-1.5 rounded-md">
               📲 Link Cliente
            </button>
          </div>
        </div>
      `);

      marker.on('click', () => {
        setSelectedOperarioId(op.id);
      });

      marker.addTo(layer);

      // Draw polyline if technician has an active order with coordinates
      if (isSelected && op.pedido_actual_id) {
        const targetPed = pedidos.find((p) => p.id === op.pedido_actual_id);
        if (targetPed?.coordenadas_gps) {
          const latlngs: L.LatLngExpression[] = [
            [op.ubicacion_gps.lat, op.ubicacion_gps.lng],
            [targetPed.coordenadas_gps.lat, targetPed.coordenadas_gps.lng],
          ];
          routePolylineRef.current = L.polyline(latlngs, {
            color: '#4f46e5',
            weight: 4,
            dashArray: '8, 8',
            opacity: 0.85,
          }).addTo(mapInstanceRef.current);
        }
      }
    });
  }, [filteredOperarios, pedidos, selectedOperarioId, selectedPedidoId]);

  // Listener for custom GPS share from marker popup
  useEffect(() => {
    const handleShareGps = (e: any) => {
      const opId = e.detail;
      const op = operarios.find((o) => o.id === opId);
      if (!op) return;
      handleSendClientGpsLink(op);
    };

    window.addEventListener('werkos_share_gps', handleShareGps);
    return () => window.removeEventListener('werkos_share_gps', handleShareGps);
  }, [operarios, pedidos]);

  // Simulated GPS Telemetry heartbeat
  useEffect(() => {
    if (!isSimulating) return;

    const interval = setInterval(() => {
      // Small simulated movement jitter for technicians en_viaje
      filteredOperarios.forEach((op) => {
        if (op.estado_campo === 'en_viaje' && op.ubicacion_gps) {
          const deltaLat = (Math.random() - 0.5) * 0.0008;
          const deltaLng = (Math.random() - 0.5) * 0.0008;
          const newSpeed = Math.floor(30 + Math.random() * 25);
          const newEta = Math.max(1, (op.eta_minutos || 15) - 1);

          werkosStore.updateOperarioLocation(
            op.id,
            {
              lat: op.ubicacion_gps.lat + deltaLat,
              lng: op.ubicacion_gps.lng + deltaLng,
            },
            {
              velocidad_kmh: newSpeed,
              eta_minutos: newEta,
            }
          );
        }
      });
    }, 4000);

    return () => clearInterval(interval);
  }, [isSimulating, filteredOperarios]);

  // Focus Map on specific technician or order
  const handleFocusLocation = (lat: number, lng: number, zoom = 14) => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([lat, lng], zoom, { duration: 1.2 });
    }
  };

  // 1-Click WhatsApp Live Tracking Dispatch to Client
  const handleSendClientGpsLink = (op: Operario) => {
    const targetPed = pedidos.find((p) => p.id === op.pedido_actual_id);
    const clienteNombre = targetPed?.cliente?.nombre || 'Estimado/a cliente';
    const telefono = targetPed?.cliente?.telefono || '+54 9 11 4433-8899';
    const ordenNum = targetPed?.numero_orden || op.pedido_actual_numero || 'ORD-2026';
    const trackingUrl = `https://tracking.werkos.app/live/${op.id}?orden=${ordenNum}`;

    const text = `Hola ${clienteNombre}, tu técnico de *La Casa de las Cortinas*, *${op.nombre}*, se encuentra en camino a tu domicilio en el vehículo *${op.vehiculo_asignado || 'Fiorino WerkOS'}*.\n\n📍 Podés seguir su ubicación GPS y tiempo estimado de llegada en tiempo real en este enlace:\n${trackingUrl}\n\nTiempo estimado de arribo: *${op.eta_minutos || 15} minutos*. ¡Muchas gracias!`;

    let cleanPhone = telefono.replace(/\D/g, '');
    if (cleanPhone.startsWith('15')) cleanPhone = '11' + cleanPhone.slice(2);
    if (!cleanPhone.startsWith('54') && cleanPhone.length >= 8) cleanPhone = '549' + cleanPhone;

    const waUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
    window.open(waUrl, '_blank');

    setCopiedLinkSuccess(op.id);
    setTimeout(() => setCopiedLinkSuccess(null), 3000);
  };

  // Perform Field Check-in
  const handlePerformCheckIn = (
    op: Operario,
    tipo: 'llegada_obra' | 'inicio_medicion' | 'inicio_instalacion' | 'completado_con_firma'
  ) => {
    const targetPed = pedidos.find((p) => p.id === op.pedido_actual_id) || pedidos[0];
    const direccion = targetPed?.direccion_obra || 'Castelli 342, Olivos';

    let nextState: EstadoCampoTecnico = 'en_obra_medicion';
    if (tipo === 'inicio_instalacion') nextState = 'en_obra_instalacion';
    if (tipo === 'completado_con_firma') nextState = 'disponible_base';

    werkosStore.recordOperarioCheckIn(op.id, {
      pedido_id: targetPed.id,
      pedido_numero: targetPed.numero_orden,
      tipo,
      direccion,
      notas: `Check-in automático registrado desde la aplicación móvil de campo.`,
    });

    werkosStore.updateOperarioLocation(
      op.id,
      op.ubicacion_gps ? { lat: op.ubicacion_gps.lat, lng: op.ubicacion_gps.lng } : { lat: -34.5098, lng: -58.4901 },
      {
        estado_campo: nextState,
        velocidad_kmh: 0,
      }
    );
  };

  return (
    <div className="flex flex-col h-[calc(100vh-80px)] bg-slate-100 overflow-hidden font-sans">
      {/* Top Telemetry Header Bar */}
      <div className="bg-white border-b border-slate-200 px-4 py-3 shrink-0 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          {/* Title & Live Status Indicator */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md">
              <Navigation className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-lg font-bold text-slate-900">Seguimiento en Campo & Google Maps</h1>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping mr-1.5" />
                  GPS EN VIVO
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Monitoreo satelital de Medidores e Instaladores y Control de SLA de Entrega Prometida (15 y 30 días)
              </p>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="flex items-center space-x-2 overflow-x-auto pb-1 lg:pb-0">
            <div className="bg-blue-50/80 border border-blue-200 rounded-xl px-3 py-1.5 flex items-center space-x-2 shrink-0">
              <Truck className="w-4 h-4 text-blue-600" />
              <div>
                <p className="text-[10px] font-bold text-blue-900 uppercase">En Ruta</p>
                <p className="text-xs font-black text-blue-700">{tecnicosEnRuta} móviles</p>
              </div>
            </div>

            <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl px-3 py-1.5 flex items-center space-x-2 shrink-0">
              <Compass className="w-4 h-4 text-emerald-600" />
              <div>
                <p className="text-[10px] font-bold text-emerald-900 uppercase">En Obra</p>
                <p className="text-xs font-black text-emerald-700">{tecnicosEnObra} activos</p>
              </div>
            </div>

            {totalUrgentes > 0 && (
              <button
                onClick={() => {
                  setActiveTab('alertas_sla');
                  setFilterSla('en_riesgo');
                }}
                className="bg-amber-50 border border-amber-300 rounded-xl px-3 py-1.5 flex items-center space-x-2 shrink-0 hover:bg-amber-100 transition-colors"
              >
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <div className="text-left">
                  <p className="text-[10px] font-bold text-amber-900 uppercase">Vencen Pronto</p>
                  <p className="text-xs font-black text-amber-700">{totalUrgentes} órdenes</p>
                </div>
              </button>
            )}

            {totalCriticos > 0 && (
              <button
                onClick={() => {
                  setActiveTab('alertas_sla');
                  setFilterSla('vencidos');
                }}
                className="bg-rose-50 border border-rose-300 rounded-xl px-3 py-1.5 flex items-center space-x-2 shrink-0 hover:bg-rose-100 transition-colors animate-pulse"
              >
                <ShieldAlert className="w-4 h-4 text-rose-600" />
                <div className="text-left">
                  <p className="text-[10px] font-bold text-rose-900 uppercase">SLA Vencido</p>
                  <p className="text-xs font-black text-rose-700">{totalCriticos} demoradas</p>
                </div>
              </button>
            )}

            {/* Simulation Play/Pause Toggle */}
            <button
              onClick={() => setIsSimulating(!isSimulating)}
              title="Pausar o reanudar telemetría GPS simulada"
              className={`p-2 rounded-xl border flex items-center space-x-1.5 text-xs font-bold transition-all ${
                isSimulating
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-700 hover:bg-indigo-100'
                  : 'bg-slate-100 border-slate-300 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {isSimulating ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{isSimulating ? 'Telemetría Activa' : 'Pausada'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Workspace: Left Map (65%) + Right Drawer (35%) */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden relative">
        {/* Map Canvas */}
        <div className="flex-1 relative h-[55vh] lg:h-auto z-0">
          <div ref={mapContainerRef} className="w-full h-full" />

          {/* Map Layer Controls Floating Island */}
          <div className="absolute top-4 left-4 z-10 bg-white/90 backdrop-blur-md rounded-xl p-1.5 shadow-lg border border-slate-200 flex items-center space-x-1 text-xs">
            <button
              type="button"
              onClick={() => setMapLayer('roadmap')}
              className={`px-2.5 py-1 rounded-lg font-bold transition-colors ${
                mapLayer === 'roadmap' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Google Map
            </button>
            <button
              type="button"
              onClick={() => setMapLayer('satellite')}
              className={`px-2.5 py-1 rounded-lg font-bold transition-colors ${
                mapLayer === 'satellite' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Satelital HD
            </button>
            <button
              type="button"
              onClick={() => setMapLayer('dark')}
              className={`px-2.5 py-1 rounded-lg font-bold transition-colors ${
                mapLayer === 'dark' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Claro
            </button>
          </div>

          {/* Floating Map Quick Actions */}
          <div className="absolute bottom-4 left-4 z-10 bg-white/95 backdrop-blur-md rounded-xl p-2 shadow-lg border border-slate-200 hidden sm:flex items-center space-x-3 text-xs">
            <div className="flex items-center space-x-1 text-slate-700 font-semibold">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span>
              <span>15d En Fecha</span>
            </div>
            <div className="flex items-center space-x-1 text-slate-700 font-semibold">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block"></span>
              <span>Vence en ≤3d</span>
            </div>
            <div className="flex items-center space-x-1 text-slate-700 font-semibold">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block"></span>
              <span>SLA Vencido</span>
            </div>
          </div>
        </div>

        {/* Right Sidebar Control Hub */}
        <div className="w-full lg:w-[420px] bg-white border-l border-slate-200 flex flex-col h-[45vh] lg:h-auto overflow-hidden shadow-lg z-10">
          {/* Tab Selection */}
          <div className="flex border-b border-slate-200 bg-slate-50/80 p-1.5 gap-1 shrink-0">
            <button
              onClick={() => setActiveTab('tecnicos')}
              className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center space-x-1.5 transition-all ${
                activeTab === 'tecnicos'
                  ? 'bg-white text-indigo-700 shadow-xs border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Truck className="w-3.5 h-3.5" />
              <span>Técnicos ({filteredOperarios.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('alertas_sla')}
              className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center space-x-1.5 transition-all ${
                activeTab === 'alertas_sla'
                  ? 'bg-white text-indigo-700 shadow-xs border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Promesas SLA ({pedidosConSla.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('checkins')}
              className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center space-x-1.5 transition-all ${
                activeTab === 'checkins'
                  ? 'bg-white text-indigo-700 shadow-xs border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Check-ins</span>
            </button>
          </div>

          {/* Search and Filters inside Tab */}
          <div className="p-3 border-b border-slate-200 bg-white space-y-2 shrink-0">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder={
                  activeTab === 'tecnicos'
                    ? 'Buscar por técnico, vehículo, orden...'
                    : 'Buscar por cliente, orden, dirección...'
                }
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {activeTab === 'tecnicos' && (
              <div className="flex items-center space-x-1.5 text-xs">
                <span className="text-[11px] font-semibold text-slate-400">Rol:</span>
                {(['todos', 'medidores', 'instaladores'] as const).map((r) => (
                  <button
                    key={r}
                    onClick={() => setFilterRole(r)}
                    className={`px-2 py-0.5 rounded-md text-[11px] font-bold capitalize transition-colors ${
                      filterRole === r
                        ? 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            )}

            {activeTab === 'alertas_sla' && (
              <div className="flex items-center space-x-1.5 text-xs">
                <span className="text-[11px] font-semibold text-slate-400">SLA:</span>
                {(['todos', 'en_riesgo', 'vencidos'] as const).map((s) => (
                  <button
                    key={s}
                    onClick={() => setFilterSla(s)}
                    className={`px-2 py-0.5 rounded-md text-[11px] font-bold capitalize transition-colors ${
                      filterSla === s
                        ? 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {s.replace('_', ' ')}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Tab Content List */}
          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            {/* TAB 1: TECNICOS EN CAMPO */}
            {activeTab === 'tecnicos' && (
              <>
                {filteredOperarios.map((op) => {
                  const isSelected = selectedOperarioId === op.id;
                  const isMedidor = op.nombre.toLowerCase().includes('medidor');
                  const isEnRuta = op.estado_campo === 'en_viaje';

                  return (
                    <div
                      key={op.id}
                      onClick={() => {
                        setSelectedOperarioId(op.id);
                        if (op.ubicacion_gps) {
                          handleFocusLocation(op.ubicacion_gps.lat, op.ubicacion_gps.lng, 15);
                        }
                      }}
                      className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                        isSelected
                          ? 'border-indigo-600 bg-indigo-50/50 shadow-md ring-2 ring-indigo-500/20'
                          : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-xs'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center space-x-2.5">
                          <div
                            className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-xs"
                            style={{ backgroundColor: op.avatar_color }}
                          >
                            {isMedidor ? '📐' : '🔧'}
                          </div>
                          <div>
                            <h4 className="font-bold text-xs text-slate-900 leading-snug">{op.nombre}</h4>
                            <p className="text-[11px] text-slate-500 font-medium">{op.vehiculo_asignado || 'Fiorino WerkOS'}</p>
                          </div>
                        </div>

                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                            isEnRuta
                              ? 'bg-blue-50 text-blue-700 border-blue-200 animate-pulse'
                              : op.estado_campo === 'en_obra_medicion' || op.estado_campo === 'en_obra_instalacion'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-slate-100 text-slate-600 border-slate-200'
                          }`}
                        >
                          {isEnRuta
                            ? `🚗 En Ruta (${op.eta_minutos || 15}m)`
                            : op.estado_campo === 'en_obra_medicion'
                            ? '📐 En Medición'
                            : op.estado_campo === 'en_obra_instalacion'
                            ? '🔧 En Montaje'
                            : '🏠 En Base'}
                        </span>
                      </div>

                      {/* Location & Battery details */}
                      <div className="mt-2.5 bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-xs space-y-1.5">
                        <div className="flex items-center justify-between text-slate-600">
                          <span className="flex items-center space-x-1">
                            <MapPin className="w-3.5 h-3.5 text-indigo-500" />
                            <span className="truncate max-w-[220px]">
                              {op.ubicacion_gps?.direccion_cercana || 'Recorrido en curso'}
                            </span>
                          </span>
                          <span className="font-bold text-emerald-700 text-[11px]">
                            ⚡ {op.ubicacion_gps?.bateria_pct || 85}%
                          </span>
                        </div>

                        {op.pedido_actual_numero && (
                          <div className="flex items-center justify-between pt-1 border-t border-slate-200/60 text-[11px]">
                            <span className="text-slate-500">Orden Asignada:</span>
                            <span className="font-bold text-indigo-900">
                              {op.pedido_actual_numero} • {op.pedido_actual_cliente}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Action Buttons */}
                      <div className="mt-3 grid grid-cols-3 gap-1.5">
                        {op.ubicacion_gps && (
                          <a
                            href={`https://www.google.com/maps/dir/?api=1&destination=${op.ubicacion_gps.lat},${op.ubicacion_gps.lng}&travelmode=driving`}
                            target="_blank"
                            rel="noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="flex items-center justify-center space-x-1 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-lg py-1.5 text-[11px] font-bold transition-colors"
                          >
                            <Navigation className="w-3 h-3" />
                            <span>GPS Maps</span>
                          </a>
                        )}

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSendClientGpsLink(op);
                          }}
                          className="flex items-center justify-center space-x-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-lg py-1.5 text-[11px] font-bold transition-colors"
                        >
                          <Share2 className="w-3 h-3" />
                          <span>{copiedLinkSuccess === op.id ? '¡Enviado!' : 'Link WhatsApp'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (op.estado_campo === 'en_viaje') {
                              handlePerformCheckIn(op, isMedidor ? 'inicio_medicion' : 'inicio_instalacion');
                            } else {
                              handlePerformCheckIn(op, 'completado_con_firma');
                            }
                          }}
                          className="flex items-center justify-center space-x-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg py-1.5 text-[11px] font-bold transition-colors"
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          <span>{op.estado_campo === 'en_viaje' ? 'Llegar' : 'Firmar'}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </>
            )}

            {/* TAB 2: PROMESAS SLA & FECHAS DE ENTREGA (15d / 30d) */}
            {activeTab === 'alertas_sla' && (
              <>
                <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-3 text-xs text-indigo-950">
                  <p className="font-bold flex items-center space-x-1.5">
                    <Sparkles className="w-4 h-4 text-indigo-600 shrink-0" />
                    <span>Control de Promesas de Entrega al Cliente</span>
                  </p>
                  <p className="text-[11px] text-indigo-800 mt-1">
                    Configurá compromisos de 15 días, 30 días o personalizados para disparar alertas preventivas y semáforos automáticos.
                  </p>
                </div>

                {pedidosConSla.map(({ pedido, sla }) => {
                  const isSelected = selectedPedidoId === pedido.id;
                  return (
                    <div
                      key={pedido.id}
                      onClick={() => {
                        setSelectedPedidoId(pedido.id);
                        if (pedido.coordenadas_gps) {
                          handleFocusLocation(pedido.coordenadas_gps.lat, pedido.coordenadas_gps.lng, 15);
                        }
                      }}
                      className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                        sla.estado_sla === 'vencido_critico'
                          ? 'border-rose-300 bg-rose-50/40'
                          : sla.estado_sla === 'alerta_urgente'
                          ? 'border-amber-300 bg-amber-50/40'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      } ${isSelected ? 'ring-2 ring-indigo-500 shadow-md' : ''}`}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="font-bold text-xs text-indigo-900">{pedido.numero_orden}</span>
                          <h4 className="font-bold text-sm text-slate-900">{pedido.cliente?.nombre || 'Cliente'}</h4>
                          <p className="text-xs text-slate-500">📍 {pedido.direccion_obra}</p>
                        </div>

                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-bold border ${
                            sla.estado_sla === 'vencido_critico'
                              ? 'bg-rose-100 text-rose-800 border-rose-300'
                              : sla.estado_sla === 'alerta_urgente'
                              ? 'bg-amber-100 text-amber-800 border-amber-300'
                              : 'bg-emerald-100 text-emerald-800 border-emerald-300'
                          }`}
                        >
                          {sla.plazo_prometido_dias} DÍAS SLA
                        </span>
                      </div>

                      {/* Progress bar of promised delivery timeline */}
                      <div className="mt-3 space-y-1">
                        <div className="flex justify-between text-[11px] font-semibold text-slate-600">
                          <span>{sla.mensaje_sla}</span>
                          <span>Límite: {sla.fecha_prometida_formateada}</span>
                        </div>
                        <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${
                              sla.estado_sla === 'vencido_critico'
                                ? 'bg-rose-600 w-full'
                                : sla.estado_sla === 'alerta_urgente'
                                ? 'bg-amber-500'
                                : 'bg-emerald-500'
                            }`}
                            style={{ width: `${Math.min(100, sla.porcentaje_plazo)}%` }}
                          />
                        </div>
                      </div>

                      {/* Reprogramming reason note if any */}
                      {pedido.motivo_reprogramacion_entrega && (
                        <p className="mt-2 text-[11px] text-slate-600 bg-white/80 p-2 rounded-md border border-slate-200 italic">
                          📝 {pedido.motivo_reprogramacion_entrega}
                        </p>
                      )}

                      {/* Action buttons */}
                      <div className="mt-3 flex items-center justify-between pt-2 border-t border-slate-200">
                        <span className="text-xs text-slate-500">
                          Técnico: <strong className="text-slate-800">{pedido.instalador_nombre || 'Sin asignar'}</strong>
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSlaModalPedido(pedido);
                          }}
                          className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-colors"
                        >
                          Editar Promesa
                        </button>
                      </div>
                    </div>
                  );
                })}
              </>
            )}

            {/* TAB 3: HISTORIAL DE CHECK-INS EN CAMPO */}
            {activeTab === 'checkins' && (
              <div className="space-y-2.5">
                {operarios.flatMap((op) => op.checkins_historial || []).length === 0 ? (
                  <p className="text-center text-xs text-slate-500 py-8">No hay check-ins registrados hoy.</p>
                ) : (
                  operarios
                    .flatMap((op) => op.checkins_historial || [])
                    .sort((a, b) => new Date(b.fecha_hora).getTime() - new Date(a.fecha_hora).getTime())
                    .map((chk) => (
                      <div key={chk.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900 flex items-center space-x-1">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>{chk.operario_nombre}</span>
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {new Date(chk.fecha_hora).toLocaleTimeString('es-AR', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                        <p className="font-semibold text-indigo-950">
                          Orden {chk.pedido_numero} •{' '}
                          {chk.tipo === 'inicio_medicion'
                            ? '📐 Medición Iniciada'
                            : chk.tipo === 'inicio_instalacion'
                            ? '🔧 Montaje Iniciado'
                            : chk.tipo === 'completado_con_firma'
                            ? '✍️ Finalizado con Firma'
                            : '📍 Llegada a Obra'}
                        </p>
                        <p className="text-[11px] text-slate-600">📍 {chk.direccion}</p>
                        {chk.notas && <p className="text-[11px] text-slate-500 italic bg-white p-1.5 rounded-md border">"{chk.notas}"</p>}
                      </div>
                    ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* SLA Modal */}
      {slaModalPedido && (
        <OrderSlaPromesaModal
          isOpen={!!slaModalPedido}
          onClose={() => setSlaModalPedido(null)}
          pedido={slaModalPedido}
        />
      )}
    </div>
  );
};
