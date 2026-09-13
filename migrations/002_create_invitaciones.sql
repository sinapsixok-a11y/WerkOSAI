CREATE TABLE IF NOT EXISTS invitaciones (
  id VARCHAR(64) PRIMARY KEY,
  token VARCHAR(128) NOT NULL UNIQUE,
  empresa_id VARCHAR(64) NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
  invitado_por VARCHAR(64) NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  email VARCHAR(255),
  rol VARCHAR(32) NOT NULL DEFAULT 'vendedor',
  nombre_sugerido VARCHAR(255),
  estado VARCHAR(32) NOT NULL DEFAULT 'pendiente',
  expira_at TIMESTAMPTZ NOT NULL,
  aceptada_at TIMESTAMPTZ,
  aceptada_por VARCHAR(64) REFERENCES usuarios(id) ON DELETE SET NULL,
  creado_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_invitaciones_token ON invitaciones(token);
CREATE INDEX IF NOT EXISTS idx_invitaciones_empresa ON invitaciones(empresa_id);
