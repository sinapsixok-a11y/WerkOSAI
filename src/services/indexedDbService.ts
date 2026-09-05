/**
 * @license
 * WerkOS - Capa de Persistencia Local IndexedDB (Dexie.js)
 * Almacena borradores de mediciones, firmas digitales de remitos y fotos de obra offline.
 * Procesa la cola de sincronización automática al restablecerse la conexión a internet.
 */

import Dexie, { Table } from 'dexie';
import { ItemSincronizacionOffline, RemitoFirmado, FotoMedicionLaser } from '../types/werkos';
import { apiClient } from './apiClient';

export interface BorradorMedicionLocal {
  id: string;
  pedido_id: string;
  pedido_numero?: string;
  ambiente: string;
  tipo_producto: string;
  ancho_mm: number;
  alto_mm: number;
  sistema_mando?: string;
  color_tela?: string;
  cotas?: any[];
  foto_url?: string;
  notas?: string;
  fecha_guardado: string;
  sincronizado: boolean;
}

export interface RemitoFirmadoLocal {
  id: string;
  pedido_id: string;
  pedido_numero: string;
  numero_remito: string;
  firmado_por: string;
  dni?: string;
  firma_base64: string;
  saldo_abonado: number;
  observaciones?: string;
  operario_entrega: string;
  fecha_hora: string;
  sincronizado: boolean;
}

export interface FotoAmbienteLocal {
  id: string;
  pedido_id: string;
  ambiente: string;
  foto_base64: string;
  origen: string;
  cotas: any[];
  timestamp: string;
  sincronizado: boolean;
}

class WerkOSIndexedDB extends Dexie {
  borradoresMediciones!: Table<BorradorMedicionLocal, string>;
  remitosFirmados!: Table<RemitoFirmadoLocal, string>;
  fotosAmbiente!: Table<FotoAmbienteLocal, string>;
  colaOffline!: Table<ItemSincronizacionOffline, string>;

  constructor() {
    super('WerkOS_Offline_DB');
    this.version(1).stores({
      borradoresMediciones: 'id, pedido_id, ambiente, fecha_guardado, sincronizado',
      remitosFirmados: 'id, pedido_id, numero_remito, firmado_por, fecha_hora, sincronizado',
      fotosAmbiente: 'id, pedido_id, ambiente, timestamp, sincronizado',
      colaOffline: 'id, tipo, pedido_id, timestamp, estado',
    });
  }
}

export const offlineDb = new WerkOSIndexedDB();

export class OfflineSyncService {
  private isProcessing = false;
  private syncListeners: Array<(status: { isOnline: boolean; pendingCount: number }) => void> = [];

  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => {
        console.log('[OfflineSyncService] Conexión a internet restablecida. Iniciando sincronización...');
        this.procesarColaSincronizacion();
      });
      window.addEventListener('offline', () => {
        console.log('[OfflineSyncService] Dispositivo sin conexión. Modo offline activo en IndexedDB.');
        this.notifyListeners();
      });
    }
  }

  public subscribe(listener: (status: { isOnline: boolean; pendingCount: number }) => void) {
    this.syncListeners.push(listener);
    return () => {
      this.syncListeners = this.syncListeners.filter((l) => l !== listener);
    };
  }

  private async notifyListeners() {
    const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
    const pendingCount = await this.getPendingCount();
    this.syncListeners.forEach((listener) => listener({ isOnline, pendingCount }));
  }

  public async getPendingCount(): Promise<number> {
    try {
      return await offlineDb.colaOffline.where('estado').equals('pendiente').count();
    } catch {
      return 0;
    }
  }

  // Guardar borrador de medición en IndexedDB
  public async guardarBorradorMedicion(borrador: Omit<BorradorMedicionLocal, 'fecha_guardado' | 'sincronizado'>) {
    const item: BorradorMedicionLocal = {
      ...borrador,
      fecha_guardado: new Date().toISOString(),
      sincronizado: false,
    };
    await offlineDb.borradoresMediciones.put(item);

    // Encolar acción de sincronización
    await this.encolarItemOffline({
      id: `sync-med-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      tipo: 'medicion',
      pedido_id: item.pedido_id,
      pedido_numero: item.pedido_numero || 'ORD-OFFLINE',
      titulo: `Medición: ${item.ambiente} (${item.ancho_mm}x${item.alto_mm}mm)`,
      timestamp: new Date().toISOString(),
      estado: 'pendiente',
      detalles: item,
    });

    this.notifyListeners();
    return item;
  }

  // Guardar firma digital de remito en IndexedDB
  public async guardarRemitoFirmado(remito: Omit<RemitoFirmadoLocal, 'sincronizado'>) {
    const item: RemitoFirmadoLocal = {
      ...remito,
      sincronizado: false,
    };
    await offlineDb.remitosFirmados.put(item);

    await this.encolarItemOffline({
      id: `sync-rem-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      tipo: 'remito_firma',
      pedido_id: item.pedido_id,
      pedido_numero: item.pedido_numero,
      titulo: `Remito Firmado ${item.numero_remito} por ${item.firmado_por}`,
      timestamp: new Date().toISOString(),
      estado: 'pendiente',
      detalles: item,
    });

    this.notifyListeners();
    return item;
  }

  // Guardar foto con cotas láser en IndexedDB
  public async guardarFotoAmbiente(foto: Omit<FotoAmbienteLocal, 'sincronizado'>) {
    const item: FotoAmbienteLocal = {
      ...foto,
      sincronizado: false,
    };
    await offlineDb.fotosAmbiente.put(item);

    await this.encolarItemOffline({
      id: `sync-foto-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      tipo: 'foto_obra',
      pedido_id: item.pedido_id,
      pedido_numero: item.pedido_id,
      titulo: `Foto de Ambiente: ${item.ambiente}`,
      timestamp: new Date().toISOString(),
      estado: 'pendiente',
      detalles: item,
    });

    this.notifyListeners();
    return item;
  }

  public async encolarItemOffline(item: ItemSincronizacionOffline) {
    await offlineDb.colaOffline.put(item);
  }

  // Procesa la cola de sincronización secuencialmente cuando hay internet
  public async procesarColaSincronizacion(): Promise<{ exitosos: number; errores: number }> {
    if (this.isProcessing) return { exitosos: 0, errores: 0 };
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      console.warn('[OfflineSyncService] No se puede sincronizar sin conexión a internet.');
      return { exitosos: 0, errores: 0 };
    }

    this.isProcessing = true;
    let exitosos = 0;
    let errores = 0;

    try {
      const itemsPendientes = await offlineDb.colaOffline
        .where('estado')
        .equals('pendiente')
        .sortBy('timestamp');

      for (const item of itemsPendientes) {
        try {
          // Enviar item de la cola offline de forma real al backend API
          const syncResponse = await apiClient.pushOfflineSync([item], item.detalles?.empresa_id || 'emp-001');

          if (!syncResponse.success) {
            throw new Error(syncResponse.failedItems?.[0]?.error || 'Error reportado por el servidor al sincronizar');
          }

          // Marcar como sincronizado exitoso en IndexedDB
          item.estado = 'sincronizado';
          await offlineDb.colaOffline.put(item);

          if (item.tipo === 'medicion' && item.detalles.id) {
            await offlineDb.borradoresMediciones.update(item.detalles.id, { sincronizado: true });
          } else if (item.tipo === 'remito_firma' && item.detalles.id) {
            await offlineDb.remitosFirmados.update(item.detalles.id, { sincronizado: true });
          } else if (item.tipo === 'foto_obra' && item.detalles.id) {
            await offlineDb.fotosAmbiente.update(item.detalles.id, { sincronizado: true });
          }

          exitosos++;
        } catch (err) {
          console.error(`[OfflineSyncService] Error al sincronizar item ${item.id}:`, err);
          item.estado = 'error';
          await offlineDb.colaOffline.put(item);
          errores++;
        }
      }
    } finally {
      this.isProcessing = false;
      this.notifyListeners();
    }

    return { exitosos, errores };
  }
}

export const offlineSyncService = new OfflineSyncService();
