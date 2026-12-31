/**
 * Feature flags para controlar la exposición de módulos en el MVP comercial.
 * Por defecto se muestran únicamente los módulos core listos para producción.
 * Para habilitar módulos experimentales o simuladores en dev/demo:
 * VITE_ENABLE_EXPERIMENTAL_MODULES=true
 */
export const FEATURE_FLAGS = {
  experimentalModules:
    typeof import.meta !== 'undefined' &&
    (import.meta as any).env?.VITE_ENABLE_EXPERIMENTAL_MODULES === 'true',
} as const;

export const EXPERIMENTAL_TABS = new Set<string>([
  'crm_leads',
  'campo',
  'gps_campo',
  'flota',
  'bot_whatsapp',
  'workspace',
  'control_acceso',
  'integraciones',
  'sql',
]);
