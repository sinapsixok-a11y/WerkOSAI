-- ============================================================================
-- WERKOS CORE / SAAS ERP-CRM MULTITENANT CORTINERÍAS, TOLDOS Y BLANQUERÍA
-- Script de Migración PostgreSQL / Supabase con RLS, Triggers y Constraints
-- ============================================================================

-- 1. EXTENSIONES REQUERIDAS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. TIPOS ENUM PERSONALIZADOS
DO $$ BEGIN
    CREATE TYPE plan_suscripcion_enum AS ENUM ('active', 'trialing', 'cancelled');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE tipo_contacto_enum AS ENUM ('cliente_final', 'arquitecto', 'decorador', 'proveedor_taller');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE estado_logistico_enum AS ENUM (
        'relevamiento_pendiente',
        'en_produccion',
        'listo_deposito',
        'obra_demorada',
        'instalado_parcial',
        'finalizado'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE tipo_producto_enum AS ENUM (
        'roller',
        'tradicional',
        'bandas',
        'toldo',
        'blanco_extra'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE estado_item_enum AS ENUM (
        'medicion',
        'confeccion',
        'listo',
        'dejado_en_obra',
        'rebotado_falla'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE destino_pago_enum AS ENUM ('sena', 'materiales', 'instalacion');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE medio_pago_enum AS ENUM ('efectivo', 'transferencia', 'cheque');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 3. TABLA: EMPRESAS (TENANTS)
CREATE TABLE IF NOT EXISTS empresas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nombre_comercial TEXT NOT NULL,
    cuit TEXT NOT NULL UNIQUE,
    plan_suscripcion plan_suscripcion_enum NOT NULL DEFAULT 'active',
    telefono TEXT,
    email TEXT,
    direccion TEXT,
    ciudad TEXT,
    logo_url TEXT,
    creado_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. TABLA: OPERARIOS (USUARIOS INTERNOS / FIRMA PIN)
CREATE TABLE IF NOT EXISTS operarios (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    empresa_id UUID NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
    nombre TEXT NOT NULL,
    rol TEXT NOT NULL CHECK (rol IN ('admin', 'ventas', 'taller', 'instalador_medidor', 'gerente')),
    pin_code_hash TEXT NOT NULL,
    avatar_color TEXT DEFAULT '#3b82f6',
    telefono TEXT,
    activo BOOLEAN NOT NULL DEFAULT true,
    creado_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. TABLA: CONTACTOS (DIRECTORIO UNIVERSAL DE CLIENTES, ARQUITECTOS Y TALLERES)
CREATE TABLE IF NOT EXISTS contactos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    empresa_id UUID NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
    nombre TEXT NOT NULL,
    telefono TEXT NOT NULL,
    email TEXT,
    direccion TEXT,
    tipo_contacto tipo_contacto_enum NOT NULL DEFAULT 'cliente_final',
    comision_base_porcentaje NUMERIC(5,2) NOT NULL DEFAULT 0.00 CHECK (comision_base_porcentaje >= 0 AND comision_base_porcentaje <= 100),
    estudio_o_empresa TEXT,
    notas TEXT,
    creado_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. TABLA: PEDIDOS (OBRAS Y TRABAJOS DE CORTINERÍA)
CREATE TABLE IF NOT EXISTS pedidos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    numero_orden TEXT NOT NULL,
    empresa_id UUID NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
    cliente_id UUID NOT NULL REFERENCES contactos(id) ON DELETE RESTRICT,
    profesional_id UUID REFERENCES contactos(id) ON DELETE SET NULL,
    comision_especifica_porcentaje NUMERIC(5,2) DEFAULT 0.00 CHECK (comision_especifica_porcentaje >= 0 AND comision_especifica_porcentaje <= 100),
    estado_logistico estado_logistico_enum NOT NULL DEFAULT 'relevamiento_pendiente',
    subtotal_materiales NUMERIC(12,2) NOT NULL DEFAULT 0.00 CHECK (subtotal_materiales >= 0),
    subtotal_instalacion NUMERIC(12,2) NOT NULL DEFAULT 0.00 CHECK (subtotal_instalacion >= 0),
    total NUMERIC(12,2) GENERATED ALWAYS AS (subtotal_materiales + subtotal_instalacion) STORED,
    saldo_pendiente NUMERIC(12,2) NOT NULL DEFAULT 0.00,
    creado_by_operario TEXT NOT NULL,
    direccion_obra TEXT NOT NULL,
    localidad_obra TEXT,
    piso_departamento TEXT,
    fecha_relevamiento TIMESTAMPTZ,
    fecha_prometida_taller TIMESTAMPTZ,
    fecha_instalacion_pactada TIMESTAMPTZ,
    instalador_asignado_id UUID REFERENCES operarios(id) ON DELETE SET NULL,
    notas_obra TEXT,
    creado_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. TABLA: PEDIDO_ITEMS (FILAS POR AMBIENTE: ROLLER, TRADICIONAL, ETC.)
CREATE TABLE IF NOT EXISTS pedido_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pedido_id UUID NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
    ambiente TEXT NOT NULL,
    tipo_producto tipo_producto_enum NOT NULL,
    detalle_tecnico JSONB NOT NULL DEFAULT '{}'::jsonb,
    -- detalle_tecnico structure:
    -- {
    --   "ancho_mm": 2400,
    --   "alto_mm": 2100,
    --   "tipo_abertura": "corrediza 2 hojas",
    --   "tela_sku": "Sunscreen 5% Blanco-Lino",
    --   "mermas_porcentaje": 10.0,
    --   "taller_asignado_id": "uuid...",
    --   "sistema_mando": "motorizado_somfy",
    --   "lado_mando": "der",
    --   "tipo_confeccion": "onda_perfecta"
    -- }
    estado_item estado_item_enum NOT NULL DEFAULT 'medicion',
    subtotal_item NUMERIC(12,2) NOT NULL DEFAULT 0.00 CHECK (subtotal_item >= 0),
    creado_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. TABLA: HISTORIAL_AUDITORIA (FIRMA DIGITAL INALTERABLE)
CREATE TABLE IF NOT EXISTS historial_auditoria (
    id BIGSERIAL PRIMARY KEY,
    pedido_id UUID NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
    operario_nombre TEXT NOT NULL,
    pin_hash_usado TEXT NOT NULL,
    accion TEXT NOT NULL,
    notas TEXT,
    creado_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. TABLA: TRANSACCIONES_CAJA (PAGOS PARCIALES, SEÑAS Y SALDOS)
CREATE TABLE IF NOT EXISTS transacciones_caja (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pedido_id UUID NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
    monto NUMERIC(12,2) NOT NULL CHECK (monto > 0),
    destino destino_pago_enum NOT NULL DEFAULT 'sena',
    medio_pago medio_pago_enum NOT NULL DEFAULT 'transferencia',
    datos_comprobante JSONB NOT NULL DEFAULT '{}'::jsonb,
    creado_by TEXT NOT NULL,
    creado_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. TABLA: INCIDENCIAS_AUDIO (NOTAS DE VOZ DEL INSTALADOR EN OBRA)
CREATE TABLE IF NOT EXISTS incidencias_audio (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pedido_id UUID NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
    item_id UUID REFERENCES pedido_items(id) ON DELETE SET NULL,
    operario_nombre TEXT NOT NULL,
    motivo TEXT NOT NULL,
    audio_url TEXT,
    duracion_segundos INTEGER NOT NULL DEFAULT 0,
    estado TEXT NOT NULL DEFAULT 'abierto' CHECK (estado IN ('abierto', 'en_revision', 'resuelto')),
    accion_tomada TEXT,
    creado_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- ÍNDICES ESTRUCTURALES PARA CONSULTAS RÁPIDAS
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_contactos_empresa ON contactos(empresa_id);
CREATE INDEX IF NOT EXISTS idx_pedidos_empresa ON pedidos(empresa_id);
CREATE INDEX IF NOT EXISTS idx_pedidos_estado ON pedidos(estado_logistico);
CREATE INDEX IF NOT EXISTS idx_pedidos_cliente ON pedidos(cliente_id);
CREATE INDEX IF NOT EXISTS idx_items_pedido ON pedido_items(pedido_id);
CREATE INDEX IF NOT EXISTS idx_transacciones_pedido ON transacciones_caja(pedido_id);
CREATE INDEX IF NOT EXISTS idx_auditoria_pedido ON historial_auditoria(pedido_id);
CREATE INDEX IF NOT EXISTS idx_incidencias_pedido ON incidencias_audio(pedido_id);

-- ============================================================================
-- FUNCIONES Y TRIGGERS AUTOMÁTICOS
-- ============================================================================

-- 1. Trigger para actualizar el campo updated_at en pedidos
CREATE OR REPLACE FUNCTION set_updated_at_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_pedidos_updated_at ON pedidos;
CREATE TRIGGER trg_pedidos_updated_at
BEFORE UPDATE ON pedidos
FOR EACH ROW
EXECUTE FUNCTION set_updated_at_timestamp();

-- 2. Trigger para recalcular automáticamente saldo_pendiente al insertar o modificar pagos
CREATE OR REPLACE FUNCTION rebalancear_saldo_pedido()
RETURNS TRIGGER AS $$
DECLARE
    v_pedido_id UUID;
    v_total NUMERIC(12,2);
    v_total_pagado NUMERIC(12,2);
BEGIN
    IF (TG_OP = 'DELETE') THEN
        v_pedido_id := OLD.pedido_id;
    ELSE
        v_pedido_id := NEW.pedido_id;
    END IF;

    -- Obtener el total del pedido
    SELECT COALESCE(subtotal_materiales + subtotal_instalacion, 0)
    INTO v_total
    FROM pedidos
    WHERE id = v_pedido_id;

    -- Calcular la suma de todos los pagos registrados
    SELECT COALESCE(SUM(monto), 0)
    INTO v_total_pagado
    FROM transacciones_caja
    WHERE pedido_id = v_pedido_id;

    -- Actualizar el saldo pendiente del pedido
    UPDATE pedidos
    SET saldo_pendiente = GREATEST(0, (v_total - v_total_pagado))
    WHERE id = v_pedido_id;

    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_rebalancear_saldo ON transacciones_caja;
CREATE TRIGGER trg_rebalancear_saldo
AFTER INSERT OR UPDATE OR DELETE ON transacciones_caja
FOR EACH ROW
EXECUTE FUNCTION rebalancear_saldo_pedido();

-- ============================================================================
-- POLÍTICAS ROW LEVEL SECURITY (RLS) MULTITENANT
-- ============================================================================

ALTER TABLE empresas ENABLE ROW LEVEL SECURITY;
ALTER TABLE operarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE contactos ENABLE ROW LEVEL SECURITY;
ALTER TABLE pedidos ENABLE ROW LEVEL SECURITY;
ALTER TABLE pedido_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE historial_auditoria ENABLE ROW LEVEL SECURITY;
ALTER TABLE transacciones_caja ENABLE ROW LEVEL SECURITY;
ALTER TABLE incidencias_audio ENABLE ROW LEVEL SECURITY;

-- Helper para extraer empresa_id del JWT de autenticación de Supabase
CREATE OR REPLACE FUNCTION get_current_empresa_id()
RETURNS UUID AS $$
BEGIN
    RETURN NULLIF(
        COALESCE(
            current_setting('request.jwt.claim.empresa_id', true),
            (current_setting('request.jwt.claims', true)::jsonb -> 'app_metadata' ->> 'empresa_id')
        ),
        ''
    )::UUID;
EXCEPTION
    WHEN OTHERS THEN
        RETURN NULL;
END;
$$ LANGUAGE plpgsql STABLE;

-- Políticas RLS para EMPRESAS
CREATE POLICY "Empresas aisladas por tenant" ON empresas
    FOR ALL
    USING (id = get_current_empresa_id() OR auth.role() = 'service_role');

-- Políticas RLS para CONTACTOS
CREATE POLICY "Contactos aislados por empresa_id" ON contactos
    FOR ALL
    USING (empresa_id = get_current_empresa_id() OR auth.role() = 'service_role')
    WITH CHECK (empresa_id = get_current_empresa_id() OR auth.role() = 'service_role');

-- Políticas RLS para PEDIDOS
CREATE POLICY "Pedidos aislados por empresa_id" ON pedidos
    FOR ALL
    USING (empresa_id = get_current_empresa_id() OR auth.role() = 'service_role')
    WITH CHECK (empresa_id = get_current_empresa_id() OR auth.role() = 'service_role');

-- Políticas RLS para PEDIDO_ITEMS
CREATE POLICY "Items de pedido pertenecen al tenant del pedido" ON pedido_items
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM pedidos
            WHERE pedidos.id = pedido_items.pedido_id
            AND (pedidos.empresa_id = get_current_empresa_id() OR auth.role() = 'service_role')
        )
    );

-- Políticas RLS para HISTORIAL_AUDITORIA
CREATE POLICY "Auditoria protegida por empresa_id del pedido" ON historial_auditoria
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM pedidos
            WHERE pedidos.id = historial_auditoria.pedido_id
            AND (pedidos.empresa_id = get_current_empresa_id() OR auth.role() = 'service_role')
        )
    );

-- Políticas RLS para TRANSACCIONES_CAJA
CREATE POLICY "Caja protegida por empresa_id del pedido" ON transacciones_caja
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM pedidos
            WHERE pedidos.id = transacciones_caja.pedido_id
            AND (pedidos.empresa_id = get_current_empresa_id() OR auth.role() = 'service_role')
        )
    );

-- Políticas RLS para INCIDENCIAS_AUDIO
CREATE POLICY "Incidencias protegidas por empresa_id del pedido" ON incidencias_audio
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM pedidos
            WHERE pedidos.id = incidencias_audio.pedido_id
            AND (pedidos.empresa_id = get_current_empresa_id() OR auth.role() = 'service_role')
        )
    );
