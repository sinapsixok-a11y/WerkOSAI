-- ============================================================================
-- WerkOS SaaS - Migration 001: Create Core Tables
-- Run with: npm run migrate
-- ============================================================================

-- Tenant empresas
CREATE TABLE IF NOT EXISTS empresas (
  id VARCHAR(64) PRIMARY KEY,
  nombre_comercial TEXT NOT NULL,
  cuit VARCHAR(32),
  plan_suscripcion VARCHAR(32) DEFAULT 'active',
  telefono TEXT,
  email TEXT,
  direccion TEXT,
  ciudad TEXT,
  creado_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Users
CREATE TABLE IF NOT EXISTS usuarios (
  id VARCHAR(64) PRIMARY KEY,
  empresa_id VARCHAR(64) NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
  nombre TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  pin_hash TEXT,
  rol VARCHAR(32) DEFAULT 'owner',
  cargo TEXT,
  avatar_color VARCHAR(16) DEFAULT '#3b82f6',
  activo BOOLEAN DEFAULT TRUE,
  ultimo_login TIMESTAMP WITH TIME ZONE,
  creado_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Memberships (multi-role, multi-tenant)
CREATE TABLE IF NOT EXISTS membresias (
  id VARCHAR(64) PRIMARY KEY,
  usuario_id VARCHAR(64) NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  empresa_id VARCHAR(64) NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
  rol VARCHAR(32) NOT NULL,
  estado VARCHAR(32) DEFAULT 'active',
  creado_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT unique_user_empresa UNIQUE (usuario_id, empresa_id)
);

-- Sessions
CREATE TABLE IF NOT EXISTS sesiones (
  id VARCHAR(64) PRIMARY KEY,
  usuario_id VARCHAR(64) NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  empresa_id VARCHAR(64) NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  creado_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Contacts (Customers, Architects, Suppliers, etc.)
CREATE TABLE IF NOT EXISTS contactos (
  id VARCHAR(64) PRIMARY KEY,
  empresa_id VARCHAR(64) NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
  nombre TEXT NOT NULL,
  apellido TEXT,
  telefono TEXT NOT NULL,
  email TEXT NOT NULL,
  direccion TEXT NOT NULL,
  tipo_contacto VARCHAR(64) NOT NULL,
  condicion_iva VARCHAR(64),
  notas TEXT,
  creado_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Quotes (Presupuestos)
CREATE TABLE IF NOT EXISTS presupuestos (
  id VARCHAR(64) PRIMARY KEY,
  numero_presupuesto VARCHAR(64) NOT NULL,
  empresa_id VARCHAR(64) NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
  cliente_id VARCHAR(64) REFERENCES contactos(id) ON DELETE SET NULL,
  cliente_nombre TEXT,
  estado VARCHAR(32) NOT NULL DEFAULT 'borrador',
  subtotal_materiales NUMERIC(12,2) DEFAULT 0,
  subtotal_instalacion NUMERIC(12,2) DEFAULT 0,
  descuento_monto NUMERIC(12,2) DEFAULT 0,
  total NUMERIC(12,2) DEFAULT 0,
  direccion_obra TEXT,
  localidad_obra TEXT,
  observaciones_obra TEXT,
  notas_comerciales TEXT,
  tiempo_entrega_estimado_dias INT DEFAULT 15,
  pedido_convertido_id VARCHAR(64),
  pedido_convertido_numero VARCHAR(64),
  creado_by TEXT,
  creado_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Quote Items (Presupuesto Items)
CREATE TABLE IF NOT EXISTS presupuesto_items (
  id VARCHAR(64) PRIMARY KEY,
  presupuesto_id VARCHAR(64) NOT NULL REFERENCES presupuestos(id) ON DELETE CASCADE,
  empresa_id VARCHAR(64) NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
  ambiente TEXT NOT NULL,
  tipo_producto VARCHAR(64) NOT NULL,
  ancho_mm INT DEFAULT 1000,
  alto_mm INT DEFAULT 1000,
  cantidad INT DEFAULT 1,
  precio_unitario NUMERIC(12,2) DEFAULT 0,
  subtotal_item NUMERIC(12,2) DEFAULT 0,
  detalle_tecnico_json TEXT,
  creado_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Orders (Pedidos)
CREATE TABLE IF NOT EXISTS pedidos (
  id VARCHAR(64) PRIMARY KEY,
  numero_orden VARCHAR(64) NOT NULL,
  empresa_id VARCHAR(64) NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
  cliente_id VARCHAR(64) REFERENCES contactos(id) ON DELETE SET NULL,
  estado_logistico VARCHAR(64) NOT NULL DEFAULT 'contacto_inicial',
  subtotal_materiales NUMERIC(12,2) DEFAULT 0,
  subtotal_instalacion NUMERIC(12,2) DEFAULT 0,
  total NUMERIC(12,2) DEFAULT 0,
  saldo_pendiente NUMERIC(12,2) DEFAULT 0,
  direccion_obra TEXT NOT NULL,
  creado_by TEXT NOT NULL,
  creado_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Order Items
CREATE TABLE IF NOT EXISTS pedido_items (
  id VARCHAR(64) PRIMARY KEY,
  pedido_id VARCHAR(64) NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
  empresa_id VARCHAR(64) NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
  ambiente TEXT NOT NULL,
  tipo_producto VARCHAR(64) NOT NULL,
  subtotal_item NUMERIC(12,2) DEFAULT 0,
  detalle_tecnico_json TEXT,
  estado_item VARCHAR(64) DEFAULT 'medicion',
  creado_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Offline Sync Events
CREATE TABLE IF NOT EXISTS sync_events (
  id VARCHAR(64) PRIMARY KEY,
  sync_event_id VARCHAR(128) NOT NULL,
  empresa_id VARCHAR(64) NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
  device_id VARCHAR(128),
  user_id VARCHAR(64),
  entity_type VARCHAR(64) NOT NULL,
  entity_id VARCHAR(128) NOT NULL,
  operation VARCHAR(32) NOT NULL,
  payload_json TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  processed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT unique_empresa_sync_event UNIQUE (empresa_id, sync_event_id)
);

-- Audit Logs
CREATE TABLE IF NOT EXISTS audit_logs (
  id SERIAL PRIMARY KEY,
  empresa_id VARCHAR(64) NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
  usuario_id VARCHAR(64),
  accion TEXT NOT NULL,
  entidad VARCHAR(64),
  entidad_id VARCHAR(128),
  detalles TEXT,
  creado_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_usuarios_empresa ON usuarios(empresa_id);
CREATE INDEX IF NOT EXISTS idx_contactos_empresa ON contactos(empresa_id);
CREATE INDEX IF NOT EXISTS idx_pedidos_empresa ON pedidos(empresa_id);
CREATE INDEX IF NOT EXISTS idx_pedido_items_pedido ON pedido_items(pedido_id);
CREATE INDEX IF NOT EXISTS idx_sync_events_empresa ON sync_events(empresa_id, sync_event_id);
CREATE INDEX IF NOT EXISTS idx_presupuestos_empresa ON presupuestos(empresa_id);
CREATE INDEX IF NOT EXISTS idx_presupuesto_items_presupuesto ON presupuesto_items(presupuesto_id);
