-- ============================================================================
-- WerkOS SaaS - Migration 002: Operational Memory / Cliente 360 / Trabajo 360
-- Additive and idempotent: extends the existing core schema without deleting data.
-- ============================================================================

-- Professional referral relationship belongs to the customer AND can be
-- overridden per work/order. Historical commission data remains on the work.
ALTER TABLE contactos
  ADD COLUMN IF NOT EXISTS profesional_referido_id VARCHAR(64),
  ADD COLUMN IF NOT EXISTS profesional_referido_nombre TEXT,
  ADD COLUMN IF NOT EXISTS profesional_comision_pct NUMERIC(7,3);

ALTER TABLE pedidos
  ADD COLUMN IF NOT EXISTS profesional_id VARCHAR(64),
  ADD COLUMN IF NOT EXISTS profesional_nombre TEXT,
  ADD COLUMN IF NOT EXISTS profesional_comision_pct NUMERIC(7,3);

CREATE INDEX IF NOT EXISTS idx_contactos_profesional_referido
  ON contactos(empresa_id, profesional_referido_id);
CREATE INDEX IF NOT EXISTS idx_pedidos_cliente
  ON pedidos(empresa_id, cliente_id);
CREATE INDEX IF NOT EXISTS idx_pedidos_profesional
  ON pedidos(empresa_id, profesional_id);

-- Structured technical fields for each made-to-measure item.
-- detalle_tecnico_json remains available for provider-specific attributes.
ALTER TABLE pedido_items
  ADD COLUMN IF NOT EXISTS ancho_mm INT,
  ADD COLUMN IF NOT EXISTS alto_mm INT,
  ADD COLUMN IF NOT EXISTS cantidad INT NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS tela TEXT,
  ADD COLUMN IF NOT EXISTS color TEXT,
  ADD COLUMN IF NOT EXISTS sistema TEXT,
  ADD COLUMN IF NOT EXISTS comando TEXT,
  ADD COLUMN IF NOT EXISTS comando_lado VARCHAR(32),
  ADD COLUMN IF NOT EXISTS motor TEXT,
  ADD COLUMN IF NOT EXISTS accesorios TEXT,
  ADD COLUMN IF NOT EXISTS observaciones_tecnicas TEXT;

-- A work can be delivered in multiple stages. This is the persistence layer
-- for the conceptual Cliente -> Obra -> Etapa -> Ambiente -> Item model.
CREATE TABLE IF NOT EXISTS trabajo_etapas (
  id VARCHAR(64) PRIMARY KEY,
  empresa_id VARCHAR(64) NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
  pedido_id VARCHAR(64) NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
  nombre TEXT NOT NULL,
  orden INT NOT NULL DEFAULT 1,
  estado VARCHAR(64) NOT NULL DEFAULT 'pendiente',
  fecha_planificada DATE,
  fecha_inicio TIMESTAMP WITH TIME ZONE,
  fecha_fin TIMESTAMP WITH TIME ZONE,
  observaciones TEXT,
  creado_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT unique_trabajo_etapa_orden UNIQUE (pedido_id, orden)
);

CREATE INDEX IF NOT EXISTS idx_trabajo_etapas_empresa_pedido
  ON trabajo_etapas(empresa_id, pedido_id, orden);

-- A relevamiento is independent from a sale. It may later be linked to a
-- quote/work, but must remain in the company's operational memory if it does
-- not convert.
CREATE TABLE IF NOT EXISTS relevamientos (
  id VARCHAR(64) PRIMARY KEY,
  empresa_id VARCHAR(64) NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
  cliente_id VARCHAR(64) REFERENCES contactos(id) ON DELETE SET NULL,
  pedido_id VARCHAR(64) REFERENCES pedidos(id) ON DELETE SET NULL,
  responsable_usuario_id VARCHAR(64),
  fecha TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  domicilio TEXT,
  ciudad TEXT,
  estado VARCHAR(64) NOT NULL DEFAULT 'realizado',
  observaciones TEXT,
  creado_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_relevamientos_empresa_cliente
  ON relevamientos(empresa_id, cliente_id, fecha DESC);
CREATE INDEX IF NOT EXISTS idx_relevamientos_empresa_pedido
  ON relevamientos(empresa_id, pedido_id);

CREATE TABLE IF NOT EXISTS relevamiento_items (
  id VARCHAR(64) PRIMARY KEY,
  empresa_id VARCHAR(64) NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
  relevamiento_id VARCHAR(64) NOT NULL REFERENCES relevamientos(id) ON DELETE CASCADE,
  ambiente TEXT NOT NULL,
  item_numero VARCHAR(32),
  tipo_producto VARCHAR(64),
  ancho_mm INT,
  alto_mm INT,
  cantidad INT NOT NULL DEFAULT 1,
  comando TEXT,
  comando_lado VARCHAR(32),
  observaciones TEXT,
  detalle_tecnico_json TEXT,
  creado_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_relevamiento_items_relevamiento
  ON relevamiento_items(empresa_id, relevamiento_id);

-- Partial payments are first-class records. pedidos.saldo_pendiente remains a
-- denormalized operational field for compatibility, while this table is the
-- source for payment history and auditability.
CREATE TABLE IF NOT EXISTS pagos (
  id VARCHAR(64) PRIMARY KEY,
  empresa_id VARCHAR(64) NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
  pedido_id VARCHAR(64) NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
  cliente_id VARCHAR(64) REFERENCES contactos(id) ON DELETE SET NULL,
  monto NUMERIC(12,2) NOT NULL CHECK (monto > 0),
  moneda VARCHAR(8) NOT NULL DEFAULT 'ARS',
  medio_pago VARCHAR(64),
  fecha_pago TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  referencia TEXT,
  observaciones TEXT,
  creado_por VARCHAR(64),
  creado_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_pagos_empresa_pedido_fecha
  ON pagos(empresa_id, pedido_id, fecha_pago DESC);
CREATE INDEX IF NOT EXISTS idx_pagos_empresa_cliente_fecha
  ON pagos(empresa_id, cliente_id, fecha_pago DESC);

-- Keep an explicit item-level history for modifications/rework. The evidence
-- fields are deliberately generic so photos/files can be attached by their
-- existing storage/sync mechanisms without coupling this migration to them.
CREATE TABLE IF NOT EXISTS pedido_item_historial (
  id VARCHAR(64) PRIMARY KEY,
  empresa_id VARCHAR(64) NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
  pedido_id VARCHAR(64) NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
  pedido_item_id VARCHAR(64) REFERENCES pedido_items(id) ON DELETE SET NULL,
  accion VARCHAR(64) NOT NULL,
  motivo TEXT,
  entregado_a TEXT,
  evidencia_ref TEXT,
  usuario_id VARCHAR(64),
  creado_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_pedido_item_historial_empresa_pedido
  ON pedido_item_historial(empresa_id, pedido_id, creado_at DESC);

-- Useful audit indexes for the continuity-of-operation model.
CREATE INDEX IF NOT EXISTS idx_audit_logs_empresa_entidad
  ON audit_logs(empresa_id, entidad, entidad_id, creado_at DESC);
