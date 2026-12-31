import React from 'react';
import { Clock, AlertTriangle, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Pedido } from '../../types/werkos';
import { calculateSemaforoDemora, werkosStore } from '../../services/store';

interface SemaforoDemoraBadgeProps {
  pedido?: Pedido;
  pedidoId?: string;
  showText?: boolean;
  compact?: boolean;
  showTooltip?: boolean;
  size?: 'sm' | 'md';
}

export const SemaforoDemoraBadge: React.FC<SemaforoDemoraBadgeProps> = ({
  pedido,
  pedidoId,
  showText = true,
  compact = false,
  showTooltip = true,
  size = 'md',
}) => {
  const resolvedPedido =
    pedido ||
    (pedidoId
      ? werkosStore.getTenantPedidos().find((p) => p.id === pedidoId) ||
        werkosStore.getAllPedidos().find((p) => p.id === pedidoId)
      : undefined);

  if (!resolvedPedido) return null;

  const semaforo = calculateSemaforoDemora(resolvedPedido);
  const effectiveSize = compact ? 'sm' : size;
  const effectiveShowText = compact ? false : showText;

  if (semaforo.estado === 'rojo') {
    return (
      <div
        className={`inline-flex items-center gap-1.5 font-bold rounded-full border bg-rose-50 text-rose-800 border-rose-200 animate-pulse ${
          effectiveSize === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs'
        }`}
        title={showTooltip ? semaforo.mensaje : undefined}
      >
        <span className="h-2 w-2 rounded-full bg-rose-600"></span>
        <AlertCircle className="w-3 h-3 text-rose-600 shrink-0" />
        {effectiveShowText && <span>Atrasado / Crítico</span>}
      </div>
    );
  }

  if (semaforo.estado === 'amarillo') {
    return (
      <div
        className={`inline-flex items-center gap-1.5 font-bold rounded-full border bg-amber-50 text-amber-800 border-amber-200 ${
          effectiveSize === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs'
        }`}
        title={showTooltip ? semaforo.mensaje : undefined}
      >
        <span className="h-2 w-2 rounded-full bg-amber-500"></span>
        <Clock className="w-3 h-3 text-amber-600 shrink-0" />
        {effectiveShowText && <span>Atención / Próximo</span>}
      </div>
    );
  }

  return (
    <div
      className={`inline-flex items-center gap-1.5 font-semibold rounded-full border bg-emerald-50 text-emerald-800 border-emerald-200 ${
        effectiveSize === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs'
      }`}
      title={showTooltip ? semaforo.mensaje : undefined}
    >
      <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
      <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
      {effectiveShowText && <span>En Término</span>}
    </div>
  );
};
