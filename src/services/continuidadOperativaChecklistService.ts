/**
 * Checklist de continuidad operativa para Trabajo 360°.
 *
 * Complementa el score sin modificar entidades ni permisos.
 * Su objetivo es indicar qué información debería estar documentada para que
 * otra persona autorizada pueda continuar el trabajo.
 */
import type { TrabajoOperativoContext } from './operationalMemoryService';

export interface ContinuidadOperativaChecklistItem {
  clave: string;
  etiqueta: string;
  completo: boolean;
}

export function buildContinuidadOperativaChecklist(
  context: TrabajoOperativoContext,
): ContinuidadOperativaChecklistItem[] {
  const itemsConMedidas = context.items.filter((item) => {
    const ancho = item.detalle_tecnico?.ancho_mm;
    const alto = item.detalle_tecnico?.alto_mm;
    return Number.isFinite(ancho) && Number.isFinite(alto) && ancho! > 0 && alto! > 0;
  });

  return [
    {
      clave: 'cliente',
      etiqueta: 'Cliente identificado',
      completo: Boolean(context.cliente),
    },
    {
      clave: 'domicilio_obra',
      etiqueta: 'Domicilio de obra',
      completo: Boolean(context.trabajo.direccion_obra?.trim()),
    },
    {
      clave: 'items',
      etiqueta: 'Ítems del trabajo',
      completo: context.items.length > 0,
    },
    {
      clave: 'medidas',
      etiqueta: 'Medidas completas',
      completo: context.items.length > 0 && itemsConMedidas.length === context.items.length,
    },
    {
      clave: 'etapas',
      etiqueta: 'Etapas operativas',
      completo: context.etapas.length > 0,
    },
  ];
}
