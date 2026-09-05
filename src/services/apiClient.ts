/**
 * @license
 * WerkOS - Centralized HTTP API Client for SaaS Backend & Multitenant Isolation
 */

import { Pedido, Contacto, UsuarioAuth, ItemSincronizacionOffline } from '../types/werkos';

const API_BASE_URL = typeof window !== 'undefined' ? window.location.origin : '';
const TOKEN_KEY = 'werkos_auth_token_v1';

export interface AuthLoginResponse {
  success: boolean;
  token?: string;
  user?: UsuarioAuth;
  error?: string;
}

export interface SyncPushResponse {
  success: boolean;
  processedCount: number;
  syncedIds: string[];
  failedItems?: { id: string; error: string }[];
}

export interface SyncPullResponse {
  success: boolean;
  timestamp: string;
  pedidos: Pedido[];
  contactos: Contacto[];
}

class WerkosApiClient {
  private token: string | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
    }
  }

  public setToken(token: string, remember: boolean = true) {
    this.token = token;
    if (typeof window !== 'undefined') {
      if (remember) {
        localStorage.setItem(TOKEN_KEY, token);
      } else {
        sessionStorage.setItem(TOKEN_KEY, token);
      }
    }
  }

  public clearToken() {
    this.token = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem(TOKEN_KEY);
      sessionStorage.removeItem(TOKEN_KEY);
    }
  }

  public getToken(): string | null {
    return this.token;
  }

  private getHeaders(empresaId?: string): HeadersInit {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    if (empresaId) {
      headers['X-Empresa-ID'] = empresaId;
    }

    return headers;
  }

  // =========================================================================
  // AUTHENTICATION ENDPOINTS
  // =========================================================================

  public async login(email: string, password: string = 'admin123'): Promise<AuthLoginResponse> {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/auth/login`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (res.ok && data.token) {
        this.setToken(data.token);
      }
      return data;
    } catch (err: any) {
      console.warn('Fallback a modo offline/demo durante login:', err);
      return { success: false, error: 'Sin conexión con el servidor de autenticación' };
    }
  }

  public async loginOperarioPin(pinCode: string, empresaId: string): Promise<AuthLoginResponse> {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/auth/login-pin`, {
        method: 'POST',
        headers: this.getHeaders(empresaId),
        body: JSON.stringify({ pinCode, empresaId }),
      });

      const data = await res.json();
      if (res.ok && data.token) {
        this.setToken(data.token);
      }
      return data;
    } catch (err: any) {
      return { success: false, error: 'Error al verificar PIN de operario' };
    }
  }

  // =========================================================================
  // MULTITENANT OPERATIONAL ENDPOINTS
  // =========================================================================

  public async getPedidos(empresaId: string): Promise<Pedido[]> {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/pedidos`, {
        headers: this.getHeaders(empresaId),
      });

      if (!res.ok) throw new Error(`HTTP error ${res.status}`);
      const data = await res.json();
      return data.pedidos || [];
    } catch (err) {
      console.warn('Error fetching pedidos from API:', err);
      return [];
    }
  }

  public async createPedido(pedido: Partial<Pedido>, empresaId: string): Promise<{ success: boolean; pedido?: Pedido; error?: string }> {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/pedidos`, {
        method: 'POST',
        headers: this.getHeaders(empresaId),
        body: JSON.stringify(pedido),
      });

      const data = await res.json();
      return data;
    } catch (err: any) {
      return { success: false, error: err.message || 'Error al guardar el pedido en el servidor' };
    }
  }

  public async getContactos(empresaId: string): Promise<Contacto[]> {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/contactos`, {
        headers: this.getHeaders(empresaId),
      });

      if (!res.ok) throw new Error(`HTTP error ${res.status}`);
      const data = await res.json();
      return data.contactos || [];
    } catch (err) {
      console.warn('Error fetching contactos from API:', err);
      return [];
    }
  }

  // =========================================================================
  // OFFLINE SYNC ENGINE ENDPOINTS
  // =========================================================================

  public async pushOfflineSync(items: ItemSincronizacionOffline[], empresaId: string): Promise<SyncPushResponse> {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/sync/push`, {
        method: 'POST',
        headers: this.getHeaders(empresaId),
        body: JSON.stringify({ items, empresaId }),
      });

      if (!res.ok) throw new Error(`HTTP error ${res.status}`);
      const data = await res.json();
      return data;
    } catch (err: any) {
      console.error('Error al sincronizar cola offline con el servidor:', err);
      return {
        success: false,
        processedCount: 0,
        syncedIds: [],
        failedItems: items.map((i) => ({ id: i.id, error: err.message || 'Error de red' })),
      };
    }
  }

  public async pullSync(empresaId: string, lastSyncTime?: string): Promise<SyncPullResponse> {
    try {
      const url = `${API_BASE_URL}/api/v1/sync/pull?empresaId=${encodeURIComponent(empresaId)}${lastSyncTime ? `&since=${encodeURIComponent(lastSyncTime)}` : ''}`;
      const res = await fetch(url, {
        headers: this.getHeaders(empresaId),
      });

      if (!res.ok) throw new Error(`HTTP error ${res.status}`);
      const data = await res.json();
      return data;
    } catch (err: any) {
      console.warn('Error al descargar novedades del servidor:', err);
      return {
        success: false,
        timestamp: new Date().toISOString(),
        pedidos: [],
        contactos: [],
      };
    }
  }
}

export const apiClient = new WerkosApiClient();
