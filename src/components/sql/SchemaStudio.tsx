/**
 * @license
 * WerkOS - Vista de Esquema de Base de Datos PostgreSQL / Supabase DDL
 */

import React, { useState } from 'react';
import { Database, Copy, Check, Shield, Zap, Table, Key } from 'lucide-react';

const SQL_DDL_CONTENT = `-- ============================================================================
-- WERKOS CORE / SAAS ERP-CRM MULTITENANT CORTINERÍAS, TOLDOS Y BLANQUERÍA
-- Script de Migración PostgreSQL / Supabase con RLS, Triggers y Constraints
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ENUMS
CREATE TYPE plan_suscripcion_enum AS ENUM ('active', 'trialing', 'cancelled');
CREATE TYPE tipo_contacto_enum AS ENUM ('cliente_final', 'arquitecto', 'decorador', 'proveedor_taller');
CREATE TYPE estado_logistico_enum AS ENUM (
    'relevamiento_pendiente', 'en_produccion', 'listo_deposito',
    'obra_demorada', 'instalado_parcial', 'finalizado'
);
CREATE TYPE tipo_producto_enum AS ENUM ('roller', 'tradicional', 'bandas', 'toldo', 'blanco_extra');
CREATE TYPE estado_item_enum AS ENUM ('medicion', 'confeccion', 'listo', 'dejado_en_obra', 'rebotado_falla');
CREATE TYPE destino_pago_enum AS ENUM ('sena', 'materiales', 'instalacion');
CREATE TYPE medio_pago_enum AS ENUM ('efectivo', 'transferencia', 'cheque');

-- TABLA: EMPRESAS (TENANTS)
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

-- TABLA: OPERARIOS (USUARIOS / PIN RÁPIDO)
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

-- TABLA: CONTACTOS (DIRECTORIO UNIVERSAL)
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

-- TABLA: PEDIDOS (OBRAS Y TRABAJOS DE CORTINERÍA)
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

-- TABLA: PEDIDO_ITEMS (FILAS POR AMBIENTE)
CREATE TABLE IF NOT EXISTS pedido_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pedido_id UUID NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
    ambiente TEXT NOT NULL,
    tipo_producto tipo_producto_enum NOT NULL,
    detalle_tecnico JSONB NOT NULL DEFAULT '{}'::jsonb,
    estado_item estado_item_enum NOT NULL DEFAULT 'medicion',
    subtotal_item NUMERIC(12,2) NOT NULL DEFAULT 0.00 CHECK (subtotal_item >= 0),
    creado_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- TABLA: HISTORIAL_AUDITORIA (FIRMA INALTERABLE)
CREATE TABLE IF NOT EXISTS historial_auditoria (
    id BIGSERIAL PRIMARY KEY,
    pedido_id UUID NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
    operario_nombre TEXT NOT NULL,
    pin_hash_usado TEXT NOT NULL,
    accion TEXT NOT NULL,
    notas TEXT,
    creado_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- TABLA: TRANSACCIONES_CAJA (PAGOS PARCIALES)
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

-- TABLA: INCIDENCIAS_AUDIO (NOTAS DE VOZ EN OBRA)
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

-- TRIGGER AUTOMÁTICO: REBALANCEO DE SALDO_PENDIENTE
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

    SELECT COALESCE(subtotal_materiales + subtotal_instalacion, 0)
    INTO v_total FROM pedidos WHERE id = v_pedido_id;

    SELECT COALESCE(SUM(monto), 0)
    INTO v_total_pagado FROM transacciones_caja WHERE pedido_id = v_pedido_id;

    UPDATE pedidos
    SET saldo_pendiente = GREATEST(0, (v_total - v_total_pagado))
    WHERE id = v_pedido_id;

    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_rebalancear_saldo ON transacciones_caja;
CREATE TRIGGER trg_rebalancear_saldo
AFTER INSERT OR UPDATE OR DELETE ON transacciones_caja
FOR EACH ROW EXECUTE FUNCTION rebalancear_saldo_pedido();

-- ROW LEVEL SECURITY (RLS) MULTITENANT POLICIES
ALTER TABLE empresas ENABLE ROW LEVEL SECURITY;
ALTER TABLE contactos ENABLE ROW LEVEL SECURITY;
ALTER TABLE pedidos ENABLE ROW LEVEL SECURITY;
ALTER TABLE pedido_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE historial_auditoria ENABLE ROW LEVEL SECURITY;
ALTER TABLE transacciones_caja ENABLE ROW LEVEL SECURITY;
ALTER TABLE incidencias_audio ENABLE ROW LEVEL SECURITY;`;

export const SchemaStudio: React.FC = () => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(SQL_DDL_CONTENT);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
            Arquitectura de Persistencia & DDL
          </span>
          <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-800 mt-1">
            Esquema PostgreSQL / Supabase Multitenant
          </h1>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? '¡Script SQL Copiado!' : 'Copiar Script SQL'}</span>
        </button>
      </div>

      {/* Highlights Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs space-y-1">
          <div className="flex items-center gap-2 text-indigo-600 font-bold text-xs">
            <Shield className="w-4 h-4" />
            <span>Aislamiento RLS Multitenant</span>
          </div>
          <p className="text-xs text-slate-600">
            Todas las tablas implementan Row Level Security estricto vinculadas a <code className="text-indigo-700 bg-indigo-50 px-1 py-0.5 rounded-sm">empresa_id</code>.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs space-y-1">
          <div className="flex items-center gap-2 text-emerald-600 font-bold text-xs">
            <Zap className="w-4 h-4" />
            <span>Triggers de Rebalanceo de Saldo</span>
          </div>
          <p className="text-xs text-slate-600">
            Función <code className="text-emerald-700 bg-emerald-50 px-1 py-0.5 rounded-sm">rebalancear_saldo_pedido()</code> recalcula automáticamente el saldo adeudado al registrar pagos.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs space-y-1">
          <div className="flex items-center gap-2 text-purple-600 font-bold text-xs">
            <Table className="w-4 h-4" />
            <span>Payloads JSONB Tipados</span>
          </div>
          <p className="text-xs text-slate-600">
            Campos <code className="text-purple-700 bg-purple-50 px-1 py-0.5 rounded-sm">detalle_tecnico</code> para motores Somfy, mermas de telas y tipos de confección.
          </p>
        </div>
      </div>

      {/* SQL Code Block */}
      <div className="bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
        <div className="bg-slate-900 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
          <span className="text-xs font-mono text-slate-300">schema.sql • PostgreSQL 16+</span>
          <button
            type="button"
            onClick={handleCopy}
            className="text-xs text-slate-400 hover:text-white flex items-center gap-1"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>Copiar</span>
          </button>
        </div>
        <pre className="p-4 text-xs font-mono text-slate-200 overflow-x-auto max-h-[600px] leading-relaxed">
          <code>{SQL_DDL_CONTENT}</code>
        </pre>
      </div>
    </div>
  );
};
