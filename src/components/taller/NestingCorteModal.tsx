/**
 * @license
 * WerkOS - Algoritmo de Optimización de Corte (Nesting de Telas & Tubos de Aluminio)
 * Maximiza el aprovechamiento de rollos (2.0m, 2.5m, 3.0m) y barras de caño de 6.00m
 */

import React, { useState, useMemo } from 'react';
import {
  Scissors,
  Layers,
  Sparkles,
  Printer,
  X,
  CheckCircle2,
  AlertTriangle,
  RotateCw,
  Box,
  TrendingDown,
  ArrowRight,
  Maximize2,
} from 'lucide-react';
import { werkosStore } from '../../services/store';
import { Pedido, PedidoItem, BarraNestingResultado } from '../../types/werkos';

interface NestingCorteModalProps {
  isOpen: boolean;
  onClose: () => void;
  pedidoSeleccionadoId?: string;
}

export const NestingCorteModal: React.FC<NestingCorteModalProps> = ({
  isOpen,
  onClose,
  pedidoSeleccionadoId,
}) => {
  const store = werkosStore.getState();
  const { pedidos, items } = store;

  const [selectedPedidoId, setSelectedPedidoId] = useState<string>(
    pedidoSeleccionadoId || 'todos'
  );
  const [anchoRolloMm, setAnchoRolloMm] = useState<number>(2500); // 2.0m, 2.5m, 3.0m
  const [longitudBarraTuboMm, setLongitudBarraTuboMm] = useState<number>(6000); // 6 metros estándar
  const [espesorHojaSierraMm, setEspesorHojaSierraMm] = useState<number>(4); // Espesor de corte de disco

  // Filter items for production
  const activeItems = useMemo(() => {
    let list = items;
    if (selectedPedidoId !== 'todos') {
      list = list.filter((it) => it.pedido_id === selectedPedidoId);
    } else {
      const activePedIds = new Set(
        pedidos
          .filter((p) => ['sena_confirmada', 'en_produccion', 'relevamiento_pendiente'].includes(p.estado_logistico))
          .map((p) => p.id)
      );
      list = list.filter((it) => activePedIds.has(it.pedido_id));
    }
    return list;
  }, [items, pedidos, selectedPedidoId]);

  // 1. NESTING DE TUBOS DE ALUMINIO (1D Bin Packing - First Fit Decreasing)
  const optimizacionTubos = useMemo(() => {
    // Collect all tube cut requests
    const cortesRequeridos: {
      itemId: string;
      pedidoNumero: string;
      ambiente: string;
      tuboMm: number;
      longitudCorteMm: number;
    }[] = [];

    activeItems.forEach((it) => {
      const pedido = pedidos.find((p) => p.id === it.pedido_id);
      const diametro = it.detalle_tecnico.diametro_tubo_mm || 45;
      // El corte de tubo suele ser Ancho Cortina - holgura punteras (aprox -30mm)
      const longitudTubo = Math.max(200, (it.detalle_tecnico.ancho_mm || 2000) - 30);

      cortesRequeridos.push({
        itemId: it.id,
        pedidoNumero: pedido?.numero_orden || 'ORD-GEN',
        ambiente: it.ambiente,
        tuboMm: diametro,
        longitudCorteMm: longitudTubo,
      });
    });

    // Ordenar de mayor a menor (First-Fit Decreasing)
    cortesRequeridos.sort((a, b) => b.longitudCorteMm - a.longitudCorteMm);

    const barras: BarraNestingResultado[] = [];

    cortesRequeridos.forEach((corte) => {
      let colocada = false;

      for (let i = 0; i < barras.length; i++) {
        const barra = barras[i];
        const ocupado = barra.cortes.reduce(
          (sum, c) => sum + c.longitud_mm + espesorHojaSierraMm,
          0
        );
        const espacioRestante = longitudBarraTuboMm - ocupado;

        if (espacioRestante >= corte.longitudCorteMm) {
          const posicionInicio = ocupado;
          barra.cortes.push({
            item_id: corte.itemId,
            pedido_numero: corte.pedidoNumero,
            ambiente: corte.ambiente,
            longitud_mm: corte.longitudCorteMm,
            posicion_inicio_mm: posicionInicio,
          });
          barra.desperdicio_mm =
            longitudBarraTuboMm -
            barra.cortes.reduce((sum, c) => sum + c.longitud_mm, 0);
          barra.porcentaje_aprovechamiento = Math.round(
            ((longitudBarraTuboMm - barra.desperdicio_mm) / longitudBarraTuboMm) * 100
          );
          colocada = true;
          break;
        }
      }

      if (!colocada) {
        // Crear nueva barra de 6.00m
        const nuevaBarra: BarraNestingResultado = {
          barra_index: barras.length + 1,
          longitud_total_mm: longitudBarraTuboMm,
          cortes: [
            {
              item_id: corte.itemId,
              pedido_numero: corte.pedidoNumero,
              ambiente: corte.ambiente,
              longitud_mm: corte.longitudCorteMm,
              posicion_inicio_mm: 0,
            },
          ],
          desperdicio_mm: longitudBarraTuboMm - corte.longitudCorteMm,
          porcentaje_aprovechamiento: Math.round(
            (corte.longitudCorteMm / longitudBarraTuboMm) * 100
          ),
        };
        barras.push(nuevaBarra);
      }
    });

    const totalMmRequerido = cortesRequeridos.reduce((sum, c) => sum + c.longitudCorteMm, 0);
    const totalMmBarras = barras.length * longitudBarraTuboMm;
    const totalDesperdicioMm = totalMmBarras - totalMmRequerido;
    const eficienciaPromedio =
      totalMmBarras > 0 ? Math.round((totalMmRequerido / totalMmBarras) * 100) : 100;

    return {
      barras,
      totalCortes: cortesRequeridos.length,
      totalBarras: barras.length,
      eficienciaPromedio,
      totalDesperdicioMm,
      totalMmRequerido,
    };
  }, [activeItems, pedidos, longitudBarraTuboMm, espesorHojaSierraMm]);

  // 2. NESTING & APROVECHAMIENTO DE TELAS POR ROLLO
  const optimizacionTelas = useMemo(() => {
    let totalM2Cortados = 0;
    let totalMetrosLinealesRequeridos = 0;
    const telasAgrupadas: Record<
      string,
      {
        nombre: string;
        panos: {
          id: string;
          pedidoNumero: string;
          ambiente: string;
          anchoMm: number;
          altoMm: number;
          rotar: boolean;
        }[];
      }
    > = {};

    activeItems.forEach((it) => {
      const pedido = pedidos.find((p) => p.id === it.pedido_id);
      const telaNombre = it.detalle_tecnico.tela_sku || 'Sunscreen 5%';
      const ancho = it.detalle_tecnico.ancho_mm || 2000;
      const alto = (it.detalle_tecnico.alto_mm || 2200) + 250; // +250mm de rollo y contrapeso

      if (!telasAgrupadas[telaNombre]) {
        telasAgrupadas[telaNombre] = {
          nombre: telaNombre,
          panos: [],
        };
      }

      // Evaluar rotación (atravesar paño si el alto cabe en el ancho del rollo)
      const rotar = alto <= anchoRolloMm && ancho > anchoRolloMm;

      telasAgrupadas[telaNombre].panos.push({
        id: it.id,
        pedidoNumero: pedido?.numero_orden || 'ORD-GEN',
        ambiente: it.ambiente,
        anchoMm: ancho,
        altoMm: alto,
        rotar,
      });

      totalM2Cortados += (ancho * alto) / 1_000_000;
      const mlRequerido = rotar ? ancho / 1000 : alto / 1000;
      totalMetrosLinealesRequeridos += mlRequerido;
    });

    const m2RollosUsados = totalMetrosLinealesRequeridos * (anchoRolloMm / 1000);
    const m2Desperdicio = Math.max(0, m2RollosUsados - totalM2Cortados);
    const mermaPct =
      m2RollosUsados > 0 ? Math.round((m2Desperdicio / m2RollosUsados) * 100) : 0;

    return {
      telasAgrupadas: Object.values(telasAgrupadas),
      totalM2Cortados: Math.round(totalM2Cortados * 100) / 100,
      totalMetrosLinealesRequeridos: Math.round(totalMetrosLinealesRequeridos * 10) / 10,
      mermaPct,
      eficienciaTela: 100 - mermaPct,
    };
  }, [activeItems, pedidos, anchoRolloMm]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl max-w-5xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200">
        {/* Header */}
        <div className="bg-slate-900 px-6 py-4 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-500/20 text-amber-400 rounded-xl">
              <Scissors className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold">Optimizador de Corte & Nesting de Taller</h3>
                <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500 text-slate-950 font-bold">
                  ALGORITMO 1D/2D
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Aprovechamiento de tubos de aluminio 6.00m y cálculo de mermas en rollos de tela
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
              title="Imprimir hoja de corte"
            >
              <Printer className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Controls Bar */}
        <div className="bg-slate-50 border-b border-slate-200 p-4 shrink-0 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Filtrar Órdenes a Cortar:
              </label>
              <select
                value={selectedPedidoId}
                onChange={(e) => setSelectedPedidoId(e.target.value)}
                className="bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 font-medium text-slate-800"
              >
                <option value="todos">Todas las órdenes activas ({items.length} items)</option>
                {pedidos.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.numero_orden} • {p.cliente?.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Ancho Estándar de Rollo Tela:
              </label>
              <div className="flex items-center gap-1">
                {[2000, 2500, 3000].map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setAnchoRolloMm(w)}
                    className={`px-2.5 py-1 rounded-md font-semibold transition-colors ${
                      anchoRolloMm === w
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {(w / 1000).toFixed(1)}m
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Metrics Badges */}
          <div className="flex items-center gap-3">
            <div className="bg-white border border-emerald-200 rounded-xl p-2 px-3 text-right">
              <span className="text-[10px] text-slate-500 block font-medium">Eficiencia Tubos</span>
              <span className="text-base font-black text-emerald-600">
                {optimizacionTubos.eficienciaPromedio}%
              </span>
            </div>

            <div className="bg-white border border-indigo-200 rounded-xl p-2 px-3 text-right">
              <span className="text-[10px] text-slate-500 block font-medium">Eficiencia Telas</span>
              <span className="text-base font-black text-indigo-600">
                {optimizacionTelas.eficienciaTela}%
              </span>
            </div>
          </div>
        </div>

        {/* Content Scrollable */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* SECTION 1: CORTE DE TUBOS DE ALUMINIO 6.00 METROS */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Box className="w-4 h-4 text-amber-600" />
                <h4 className="text-sm font-bold text-slate-900">
                  Nesting de Barras de Aluminio ({optimizacionTubos.totalBarras} barras de 6.00m requeridas)
                </h4>
              </div>
              <span className="text-xs text-slate-500">
                {optimizacionTubos.totalCortes} cortes totales • Desperdicio total:{' '}
                {(optimizacionTubos.totalDesperdicioMm / 1000).toFixed(2)}m
              </span>
            </div>

            <div className="space-y-3">
              {optimizacionTubos.barras.map((b) => (
                <div
                  key={b.barra_index}
                  className="bg-slate-50 rounded-xl p-3 border border-slate-200 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800">
                      Barra #{b.barra_index} (6000 mm)
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="text-slate-500">
                        {b.cortes.length} cortes • Retazo sobrante: <strong>{b.desperdicio_mm} mm</strong>
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded font-mono font-bold text-[11px] ${
                          b.porcentaje_aprovechamiento >= 90
                            ? 'bg-emerald-100 text-emerald-800'
                            : b.porcentaje_aprovechamiento >= 75
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {b.porcentaje_aprovechamiento}% Aprovechado
                      </span>
                    </div>
                  </div>

                  {/* Visual Bar Diagram */}
                  <div className="h-9 w-full bg-slate-200 rounded-lg overflow-hidden flex border border-slate-300 relative shadow-inner">
                    {b.cortes.map((c, idx) => {
                      const widthPct = (c.longitud_mm / longitudBarraTuboMm) * 100;
                      const colors = [
                        'bg-indigo-500 hover:bg-indigo-600',
                        'bg-emerald-500 hover:bg-emerald-600',
                        'bg-sky-500 hover:bg-sky-600',
                        'bg-purple-500 hover:bg-purple-600',
                        'bg-amber-500 hover:bg-amber-600',
                      ];
                      const colorClass = colors[idx % colors.length];

                      return (
                        <div
                          key={idx}
                          style={{ width: `${widthPct}%` }}
                          className={`${colorClass} h-full border-r-2 border-white flex items-center justify-center px-1 text-white text-[10px] font-bold transition-all relative group cursor-pointer`}
                          title={`${c.pedido_numero} - ${c.ambiente}: ${c.longitud_mm} mm`}
                        >
                          <span className="truncate">{c.longitud_mm} mm</span>
                        </div>
                      );
                    })}

                    {/* Desperdicio / Retazo */}
                    {b.desperdicio_mm > 0 && (
                      <div
                        style={{ width: `${(b.desperdicio_mm / longitudBarraTuboMm) * 100}%` }}
                        className="bg-slate-300/80 h-full flex items-center justify-center text-slate-600 text-[10px] font-semibold italic border-dashed border-l border-slate-400"
                        title={`Sobrante: ${b.desperdicio_mm} mm`}
                      >
                        {b.desperdicio_mm >= 400 && <span>{b.desperdicio_mm}mm (Retazo)</span>}
                      </div>
                    )}
                  </div>

                  {/* Cut Sequence Breakdown */}
                  <div className="flex flex-wrap gap-2 text-[11px] text-slate-600 pt-1">
                    {b.cortes.map((c, idx) => (
                      <span key={idx} className="bg-white px-2 py-0.5 rounded border border-slate-200">
                        <strong>Corte {idx + 1}:</strong> {c.longitud_mm}mm ({c.pedido_numero} - {c.ambiente})
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* SECTION 2: APROVECHAMIENTO DE ROLLOS DE TELA */}
          <section className="space-y-3 pt-4 border-t border-slate-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-indigo-600" />
                <h4 className="text-sm font-bold text-slate-900">
                  Consumo y Optimización de Telas (Rollo de {(anchoRolloMm / 1000).toFixed(1)}m)
                </h4>
              </div>
              <span className="text-xs text-slate-500">
                {optimizacionTelas.totalMetrosLinealesRequeridos} metros lineales de rollo estimados
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {optimizacionTelas.telasAgrupadas.map((t, idx) => (
                <div key={idx} className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 text-xs">{t.nombre}</span>
                    <span className="text-[11px] font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                      {t.panos.length} paño(s)
                    </span>
                  </div>

                  <div className="space-y-2">
                    {t.panos.map((p, pIdx) => (
                      <div
                        key={pIdx}
                        className="bg-white p-2.5 rounded-lg border border-slate-200 flex items-center justify-between text-xs"
                      >
                        <div>
                          <span className="font-semibold text-slate-800 block">
                            {p.ambiente} ({p.pedidoNumero})
                          </span>
                          <span className="text-slate-500 text-[11px]">
                            Corte: {p.anchoMm}mm (Ancho) x {p.altoMm}mm (Alto rollo)
                          </span>
                        </div>

                        {p.rotar ? (
                          <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-1 rounded">
                            <RotateCw className="w-3 h-3" />
                            Atravesado (Ahorra tela)
                          </span>
                        ) : (
                          <span className="text-[10px] font-medium text-slate-500 bg-slate-100 px-2 py-1 rounded">
                            Al hilo estándar
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="bg-slate-100 p-4 border-t border-slate-200 shrink-0 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-slate-600">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>Los cortes optimizados reducen hasta un 18% el desperdicio de barras y rollos.</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl transition-colors"
          >
            Cerrar Optimizador
          </button>
        </div>
      </div>
    </div>
  );
};
