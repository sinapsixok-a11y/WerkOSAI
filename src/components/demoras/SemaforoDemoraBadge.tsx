import React from 'react';
import { Clock, AlertTriangle, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Pedido } from '../../types/werkos';
import { calculateSemaforoDemora } from '../../services/store';

interface SemaforoDemoraBadgeProps {
  pedido: Pedido;
  showText?: boolean;
  size?: 'sm' | 'md';
}

export const SemaforoDemoraBadge: React.FC<SemaforoDemoraBadgeProps> = ({
  pedido,
  showText = true,
  size = 'md',
}) => {
  const semaforo = calculateSemaforoDemora(pedido);

  if (semaforo.estado === 'rojo') {
    return (
      <div
        className={`inline-flex items-center gap-1.5 font-bold rounded-full border bg-rose-50 text-rose-800 border-rose-200 animate-pulse ${
          size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs'
        }`}
        title={semaforo.mensaje}
      >
        <span className="h-2 w-2 rounded-full bg-rose-600"></span>
        <AlertCircle className="w-3 h-3 text-rose-600 shrink-0" />
        {showText && <span>Atrasado / Crítico</span>}
      </div>
    );
  }

  if (semaforo.estado === 'amarillo') {
    return (
      <div
        className={`inline-flex items-center gap-1.5 font-bold rounded-full border bg-amber-50 text-amber-800 border-amber-200 ${
          size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs'
        }`}
        title={semaforo.mensaje}
      >
        <span className="h-2 w-2 rounded-full bg-amber-500"></span>
        <Clock className="w-3 h-3 text-amber-600 shrink-0" />
        {showText && <span>Atención / Próximo</span>}
      </div>
    );
  }

  return (
    <div
      className={`inline-flex items-center gap-1.5 font-semibold rounded-full border bg-emerald-50 text-emerald-800 border-emerald-200 ${
        size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs'
      }`}
      title={semaforo.mensaje}
    >
      <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
      <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
      {showText && <span>En Término</span>}
    </div>
  );
};
