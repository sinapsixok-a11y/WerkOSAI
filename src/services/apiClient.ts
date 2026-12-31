/**
 * @license
 * WerkOS - Centralized HTTP API Client for SaaS Backend & Multitenant Isolation
 */

import { Pedido, Contacto, Presupuesto, UsuarioAuth, ItemSincronizacionOffline } from '../types/werkos';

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

  public async loginWithGoogle(credential: string): Promise<AuthLoginResponse> {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/auth/google`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify({ credential }),
      });

      const data = await res.json();
      if (res.ok && data.token) {
        this.setToken(data.token);
      }
      return data;
    } catch (err: any) {
      return { success: false, error: err.message || 'Sin conexión con el servidor de autenticación' };
    }
  }

  public async getMe(): Promise<AuthLoginResponse> {
    if (!this.token) {
      return { success: false, error: 'Sin sesión (token ausente)' };
    }

    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/auth/me`, {
        method: 'GET',
        headers: this.getHeaders(),
      });

      if (res.status === 401) {
        this.clearToken();
        return { success: false, error: 'Sesión expirada o inválida' };
      }

      const data = await res.json();
      return data;
    } catch (err: any) {
      return { success: false, error: err.message || 'Error al conectar con el servidor para revalidar sesión' };
    }
  }

  public async logout(): Promise<{ success: boolean }> {
    try {
      if (this.token) {
        await fetch(`${API_BASE_URL}/api/v1/auth/logout`, {
          method: 'POST',
          headers: this.getHeaders(),
        });
      }
    } catch (err) {
      // Ignore network errors on logout
    } finally {
      this.clearToken();
    }
    return { success: true };
  }

  public async register(params: {
    nombre_comercial: string;
    cuit?: string;
    owner_nombre: string;
    owner_email: string;
    password?: string;
    plan_tier?: string;
    telefono?: string;
    ciudad?: string;
  }): Promise<AuthLoginResponse> {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/auth/register`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(params),
      });

      const data = await res.json();
      if (res.ok && data.token) {
        this.setToken(data.token);
      }
      return data;
    } catch (err: any) {
      return { success: false, error: err.message || 'Error al conectar con el servidor de registro' };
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

  public async getItemsByPedido(pedidoId: string, empresaId: string): Promise<any[]> {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/pedidos/${encodeURIComponent(pedidoId)}/items`, {
        headers: this.getHeaders(empresaId),
      });

      if (!res.ok) throw new Error(`HTTP error ${res.status}`);
      const data = await res.json();
      return data.items || [];
    } catch (err) {
      console.warn('Error fetching items from API:', err);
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

  public async createContacto(contacto: Partial<Contacto>, empresaId: string): Promise<{ success: boolean; contacto?: Contacto; error?: string }> {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/contactos`, {
        method: 'POST',
        headers: this.getHeaders(empresaId),
        body: JSON.stringify(contacto),
      });

      const data = await res.json();
      return data;
    } catch (err: any) {
      return { success: false, error: err.message || 'Error al guardar contacto en el servidor' };
    }
  }

  public async getPresupuestos(empresaId: string): Promise<Presupuesto[]> {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/presupuestos`, {
        headers: this.getHeaders(empresaId),
      });

      if (!res.ok) throw new Error(`HTTP error ${res.status}`);
      const data = await res.json();
      return data.presupuestos || [];
    } catch (err) {
      console.warn('Error fetching presupuestos from API:', err);
      return [];
    }
  }

  public async createPresupuesto(presupuesto: Partial<Presupuesto>, empresaId: string): Promise<{ success: boolean; presupuesto?: Presupuesto; error?: string }> {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/presupuestos`, {
        method: 'POST',
        headers: this.getHeaders(empresaId),
        body: JSON.stringify(presupuesto),
      });

      const data = await res.json();
      return data;
    } catch (err: any) {
      return { success: false, error: err.message || 'Error al guardar cotización en el servidor' };
    }
  }

  public async convertirPresupuestoAPedido(presupuestoId: string, empresaId: string): Promise<{ success: boolean; pedidoId?: string; numeroOrden?: string; error?: string }> {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/presupuestos/${encodeURIComponent(presupuestoId)}/convertir`, {
        method: 'POST',
        headers: this.getHeaders(empresaId),
      });

      const data = await res.json();
      return data;
    } catch (err: any) {
      return { success: false, error: err.message || 'Error al convertir cotización a pedido' };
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

  public async getPublicTracking(code: string): Promise<{
    success: boolean;
    tracking?: {
      id: string;
      numero_orden: string;
      estado_logistico: string;
      direccion_obra: string;
      updated_at: string;
      creado_at: string;
      empresa_nombre: string;
      empresa_telefono: string;
    };
    error?: string;
  }> {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/tracking/${encodeURIComponent(code.trim())}`);
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || `HTTP ${res.status}` };
      }
      return data;
    } catch (err: any) {
      return { success: false, error: err.message || 'No se pudo consultar el seguimiento' };
    }
  }

  public async createSubscriptionCheckout(
    payload: {
      planId: string;
      billingCycle: 'monthly' | 'annual';
      email?: string;
      paymentMethod?: string;
    },
    empresaId?: string
  ): Promise<{
    success: boolean;
    mode?: 'mercadopago_redirect' | 'trial_activated';
    init_point?: string;
    message?: string;
    error?: string;
  }> {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/suscripciones/checkout`, {
        method: 'POST',
        headers: this.getHeaders(empresaId),
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || `HTTP ${res.status}` };
      }
      return data;
    } catch (err: any) {
      return { success: false, error: err.message || 'Error al iniciar la suscripción' };
    }
  }
}

export const apiClient = new WerkosApiClient();
