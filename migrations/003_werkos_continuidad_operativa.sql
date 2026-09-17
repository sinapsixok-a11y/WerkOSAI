-- WerkOS — Migration 003: Continuidad Operativa
-- Additive/idempotent. No pilot or seed data.

CREATE TABLE IF NOT EXISTS continuidad_eventos (
  id VARCHAR(64) PRIMARY KEY,
  empresa_id VARCHAR(64) NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
  pedido_id VARCHAR(64) NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
  pedido_item_id VARCHAR(64) REFERENCES pedido_items(id) ON DELETE SET NULL,
  tipo VARCHAR(64) NOT NULL,
  motivo TEXT,
  detalle TEXT,
  responsable_anterior_id VARCHAR(64),
  responsable_nuevo_id VARCHAR(64),
  entregado_a TEXT,
  evidencia_ref TEXT,
  creado_por VARCHAR(64),
  creado_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT continuidad_evento_tipo_chk CHECK (tipo IN ('transferencia','modificacion','reingreso','evidencia','nota_operativa'))
);

CREATE INDEX IF NOT EXISTS idx_continuidad_eventos_empresa_pedido_fecha
  ON continuidad_eventos(empresa_id, pedido_id, creado_at DESC);
CREATE INDEX IF NOT EXISTS idx_continuidad_eventos_empresa_responsable
  ON continuidad_eventos(empresa_id, responsable_nuevo_id, creado_at DESC);
CREATE INDEX IF NOT EXISTS idx_continuidad_eventos_item
  ON continuidad_eventos(empresa_id, pedido_item_id, creado_at DESC);

-- Explicit evidence metadata keeps the operational event auditable while the
-- actual binary remains in the existing storage/sync mechanism.
CREATE TABLE IF NOT EXISTS continuidad_evidencias (
  id VARCHAR(64) PRIMARY KEY,
  empresa_id VARCHAR(64) NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
  pedido_id VARCHAR(64) NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
  pedido_item_id VARCHAR(64) REFERENCES pedido_items(id) ON DELETE SET NULL,
  evento_id VARCHAR(64) REFERENCES continuidad_eventos(id) ON DELETE SET NULL,
  archivo_ref TEXT NOT NULL,
  tipo_mime VARCHAR(128),
  descripcion TEXT,
  creado_por VARCHAR(64),
  creado_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_continuidad_evidencias_empresa_pedido
  ON continuidad_evidencias(empresa_id, pedido_id, creado_at DESC);
