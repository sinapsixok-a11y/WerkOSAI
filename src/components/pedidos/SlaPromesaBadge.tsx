import React, { useState } from 'react';
import { Clock, AlertTriangle, ShieldAlert, CheckCircle2, ChevronRight } from 'lucide-react';
import { Pedido } from '../../types/werkos';
import { calculateSLAEntrega } from '../../services/store';
import { OrderSlaPromesaModal } from './OrderSlaPromesaModal';

interface SlaPromesaBadgeProps {
  pedido: Pedido;
  size?: 'sm' | 'md' | 'lg';
  showModalOnClick?: boolean;
}

export const SlaPromesaBadge: React.FC<SlaPromesaBadgeProps> = ({
  pedido,
  size = 'md',
  showModalOnClick = true,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const sla = calculateSLAEntrega(pedido);

  // Styling by SLA status
  let badgeStyle = 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100/80';
  let dotStyle = 'bg-emerald-500';
  let icon = <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />;

  if (sla.estado_sla === 'vencido_critico') {
    badgeStyle = 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100/80 ring-1 ring-rose-300/40 animate-pulse';
    dotStyle = 'bg-rose-500';
    icon = <ShieldAlert className="w-3.5 h-3.5 text-rose-600 shrink-0" />;
  } else if (sla.estado_sla === 'alerta_urgente') {
    badgeStyle = 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100/80 ring-1 ring-amber-300/40';
    dotStyle = 'bg-amber-500';
    icon = <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />;
  }

  const labelText =
    sla.estado_sla === 'vencido_critico'
      ? `${sla.plazo_prometido_dias}d Prometidos • Vencido (-${Math.abs(sla.dias_restantes || 0)}d)`
      : sla.estado_sla === 'alerta_urgente'
      ? `${sla.plazo_prometido_dias}d Prometidos • Vence en ${sla.dias_restantes === 0 ? 'HOY' : `${sla.dias_restantes}d`}`
      : `${sla.plazo_prometido_dias}d Prometidos • Quedan ${sla.dias_restantes}d`;

  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          if (showModalOnClick) setIsModalOpen(true);
        }}
        title={`Promesa de entrega pactada con cliente: ${sla.plazo_prometido_dias} días (Límite: ${sla.fecha_prometida_formateada}). Clic para editar o reprogramar.`}
        className={`inline-flex items-center space-x-1.5 rounded-full border font-semibold transition-all ${badgeStyle} ${
          size === 'sm'
            ? 'px-2 py-0.5 text-[10px]'
            : size === 'lg'
            ? 'px-3 py-1.5 text-xs'
            : 'px-2.5 py-1 text-xs'
        }`}
      >
        <span className={`w-1.5 h-1.5 rounded-full ${dotStyle} shrink-0`} />
        <span>{labelText}</span>
        {showModalOnClick && <ChevronRight className="w-3 h-3 opacity-60 ml-0.5" />}
      </button>

      {showModalOnClick && (
        <OrderSlaPromesaModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          pedido={pedido}
        />
      )}
    </>
  );
};
