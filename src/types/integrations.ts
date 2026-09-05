/**
 * @license
 * WerkOS v1.6 - Marketplace de Integraciones & Conectores Modulares
 */

import { ActiveTab } from '../components/navigation/TopBar';

export type IntegrationCategory =
  | 'todas'
  | 'ventas_clientes'
  | 'medicion_taller'
  | 'logistica_hardware'
  | 'conectadas';

export type IntegrationStatus = 'conectado' | 'disponible' | 'requiere_upgrade';

export interface IntegrationConnector {
  id: string;
  name: string;
  shortName: string;
  partnerBrand: string;
  category: 'ventas_clientes' | 'medicion_taller' | 'logistica_hardware';
  categoryLabel: string;
  iconName: string;
  badge: string;
  badgeColor: string;
  minPlan: 'starter' | 'pro' | 'premium';
  isHardwareAddon?: boolean;
  status: IntegrationStatus;
  description: string;
  longDescription: string;
  features: string[];
  lastSync?: string;
  eventsCount?: number;
  uptime?: string;
  navigateTab?: ActiveTab;
  docsUrl?: string;
  configFields: {
    key: string;
    label: string;
    type: 'text' | 'password' | 'select' | 'boolean' | 'url';
    placeholder?: string;
    defaultValue?: string | boolean;
    description?: string;
    options?: { label: string; value: string }[];
  }[];
  currentConfig?: Record<string, any>;
}

export interface UpSellModalData {
  isOpen: boolean;
  integration?: IntegrationConnector;
  requiredPlan: 'pro' | 'premium';
}

export interface ConfigModalData {
  isOpen: boolean;
  integration?: IntegrationConnector;
}
