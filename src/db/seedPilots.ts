import { Pool } from 'pg';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

dotenv.config();

async function runSeed() {
  const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!connectionString) {
    console.error('❌ Error: DATABASE_URL no está definida en las variables de entorno.');
    process.exit(1);
  }

  const pool = new Pool({
    connectionString,
    ssl: { rejectUnauthorized: false },
    max: 1,
    connectionTimeoutMillis: 10000,
  });

  const client = await pool.connect();
  const logEntries: string[] = [];
  const log = (msg: string) => {
    console.log(msg);
    logEntries.push(msg);
  };

  log(`========================================================================`);
  log(`🌱 Ejecución de Seed Idempotente de Tenants Piloto - ${new Date().toISOString()}`);
  log(`========================================================================`);

  try {
    await client.query('BEGIN');

    // Default Passwords & Hashes
    const passwordOwnerA = await bcrypt.hash('PilotA2026!', 10);
    const passwordOwnerB = await bcrypt.hash('PilotB2026!', 10);
    const passwordOperario = await bcrypt.hash('OperarioTemporal2026!', 10);

    const pinMedidorA = await bcrypt.hash('1234', 10);
    const pinInstaladorA = await bcrypt.hash('5678', 10);
    const pinTecnicoB = await bcrypt.hash('9012', 10);

    // =========================================================================
    // PILOTO A: Cortinería Nordelta (Plan: pro)
    // =========================================================================
    const empresaA = {
      id: 'emp-piloto-a',
      nombre_comercial: 'Cortinería Piloto A - Nordelta',
      cuit: '30-71999001-8',
      plan_suscripcion: 'pro',
      telefono: '+54 11 4799-0001',
      email: 'contacto@piloto-a.com',
      direccion: 'Av. del Puerto 240, Nordelta Plaza',
      ciudad: 'Tigre / Nordelta',
    };

    const checkEmpA = await client.query('SELECT id FROM empresas WHERE id = $1 OR nombre_comercial = $2', [
      empresaA.id,
      empresaA.nombre_comercial,
    ]);

    if (checkEmpA.rows.length === 0) {
      await client.query(
        `INSERT INTO empresas (id, nombre_comercial, cuit, plan_suscripcion, telefono, email, direccion, ciudad)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [empresaA.id, empresaA.nombre_comercial, empresaA.cuit, empresaA.plan_suscripcion, empresaA.telefono, empresaA.email, empresaA.direccion, empresaA.ciudad]
      );
      log(`  ✓ Empresa creada: ${empresaA.nombre_comercial} (${empresaA.id}) [Plan: ${empresaA.plan_suscripcion}]`);
    } else {
      log(`  ℹ️ Empresa ya existente: ${empresaA.nombre_comercial}`);
    }

    const usuariosA = [
      {
        id: 'usr-owner-piloto-a',
        empresa_id: empresaA.id,
        nombre: 'Diego Owner Nordelta',
        email: 'owner@piloto-a.com',
        password_hash: passwordOwnerA,
        pin_hash: null,
        rol: 'owner',
        cargo: 'Dueño / Director General',
      },
      {
        id: 'usr-vendedor-piloto-a',
        empresa_id: empresaA.id,
        nombre: 'Carlos Vendedor',
        email: 'vendedor@piloto-a.com',
        password_hash: passwordOperario,
        pin_hash: null,
        rol: 'vendedor',
        cargo: 'Asesor Comercial',
      },
      {
        id: 'usr-medidor-piloto-a',
        empresa_id: empresaA.id,
        nombre: 'Gonzalo Medidor',
        email: 'medidor@piloto-a.com',
        password_hash: passwordOperario,
        pin_hash: pinMedidorA,
        rol: 'medidor',
        cargo: 'Técnico de Relevamiento',
      },
      {
        id: 'usr-instalador-piloto-a',
        empresa_id: empresaA.id,
        nombre: 'Marcos Instalador',
        email: 'instalador@piloto-a.com',
        password_hash: passwordOperario,
        pin_hash: pinInstaladorA,
        rol: 'instalador',
        cargo: 'Técnico de Instalación',
      },
    ];

    for (const u of usuariosA) {
      const resUser = await client.query(
        `INSERT INTO usuarios (id, empresa_id, nombre, email, password_hash, pin_hash, rol, cargo, activo)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, true)
         ON CONFLICT (email) DO NOTHING
         RETURNING id`,
        [u.id, u.empresa_id, u.nombre, u.email, u.password_hash, u.pin_hash, u.rol, u.cargo]
      );

      let usuarioIdReal: string;
      if (resUser.rows.length > 0) {
        usuarioIdReal = resUser.rows[0].id;
        log(`  ✓ Usuario creado: ${u.nombre} (${u.email}) [Rol: ${u.rol}, PIN: ${u.pin_hash ? 'SÍ' : 'NO'}]`);
      } else {
        const existing = await client.query('SELECT id FROM usuarios WHERE email = $1', [u.email]);
        usuarioIdReal = existing.rows[0].id;
        log(`  ℹ️ Usuario ya existente: ${u.nombre} (${u.email}) [ID Real: ${usuarioIdReal}]`);
      }

      await client.query(
        `INSERT INTO membresias (id, usuario_id, empresa_id, rol, estado)
         VALUES ($1, $2, $3, $4, 'active')
         ON CONFLICT (usuario_id, empresa_id) DO NOTHING`,
        [`mem-${usuarioIdReal}`, usuarioIdReal, u.empresa_id, u.rol]
      );
    }

    // =========================================================================
    // PILOTO B: Toldos Palermo (Plan: premium)
    // =========================================================================
    const empresaB = {
      id: 'emp-piloto-b',
      nombre_comercial: 'Toldos Piloto B - Palermo',
      cuit: '30-71999002-9',
      plan_suscripcion: 'premium',
      telefono: '+54 11 4899-0002',
      email: 'contacto@piloto-b.com',
      direccion: 'Av. Santa Fe 3400',
      ciudad: 'CABA / Palermo',
    };

    const checkEmpB = await client.query('SELECT id FROM empresas WHERE id = $1 OR nombre_comercial = $2', [
      empresaB.id,
      empresaB.nombre_comercial,
    ]);

    if (checkEmpB.rows.length === 0) {
      await client.query(
        `INSERT INTO empresas (id, nombre_comercial, cuit, plan_suscripcion, telefono, email, direccion, ciudad)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [empresaB.id, empresaB.nombre_comercial, empresaB.cuit, empresaB.plan_suscripcion, empresaB.telefono, empresaB.email, empresaB.direccion, empresaB.ciudad]
      );
      log(`  ✓ Empresa creada: ${empresaB.nombre_comercial} (${empresaB.id}) [Plan: ${empresaB.plan_suscripcion}]`);
    } else {
      log(`  ℹ️ Empresa ya existente: ${empresaB.nombre_comercial}`);
    }

    const usuariosB = [
      {
        id: 'usr-owner-piloto-b',
        empresa_id: empresaB.id,
        nombre: 'Matías Owner Palermo',
        email: 'owner@piloto-b.com',
        password_hash: passwordOwnerB,
        pin_hash: null,
        rol: 'owner',
        cargo: 'Dueño / Gerente General',
      },
      {
        id: 'usr-vendedor-piloto-b',
        empresa_id: empresaB.id,
        nombre: 'Lucas Vendedor',
        email: 'vendedor@piloto-b.com',
        password_hash: passwordOperario,
        pin_hash: null,
        rol: 'vendedor',
        cargo: 'Ejecutivo de Ventas',
      },
      {
        id: 'usr-tecnico-piloto-b',
        empresa_id: empresaB.id,
        nombre: 'Roberto Técnico',
        email: 'tecnico@piloto-b.com',
        password_hash: passwordOperario,
        pin_hash: pinTecnicoB,
        rol: 'instalador',
        cargo: 'Técnico Especialista',
      },
    ];

    for (const u of usuariosB) {
      const resUser = await client.query(
        `INSERT INTO usuarios (id, empresa_id, nombre, email, password_hash, pin_hash, rol, cargo, activo)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, true)
         ON CONFLICT (email) DO NOTHING
         RETURNING id`,
        [u.id, u.empresa_id, u.nombre, u.email, u.password_hash, u.pin_hash, u.rol, u.cargo]
      );

      let usuarioIdReal: string;
      if (resUser.rows.length > 0) {
        usuarioIdReal = resUser.rows[0].id;
        log(`  ✓ Usuario creado: ${u.nombre} (${u.email}) [Rol: ${u.rol}, PIN: ${u.pin_hash ? 'SÍ' : 'NO'}]`);
      } else {
        const existing = await client.query('SELECT id FROM usuarios WHERE email = $1', [u.email]);
        usuarioIdReal = existing.rows[0].id;
        log(`  ℹ️ Usuario ya existente: ${u.nombre} (${u.email}) [ID Real: ${usuarioIdReal}]`);
      }

      await client.query(
        `INSERT INTO membresias (id, usuario_id, empresa_id, rol, estado)
         VALUES ($1, $2, $3, $4, 'active')
         ON CONFLICT (usuario_id, empresa_id) DO NOTHING`,
        [`mem-${usuarioIdReal}`, usuarioIdReal, u.empresa_id, u.rol]
      );
    }

    await client.query('COMMIT');
    log('✅ Seed completado exitosamente.');
    log(`========================================================================\n`);

    const logPath = path.join(process.cwd(), 'seed-pilots.log');
    fs.appendFileSync(logPath, logEntries.join('\n') + '\n');
  } catch (err: any) {
    await client.query('ROLLBACK');
    log(`❌ Error durante la ejecución del Seed: ${err.message}`);
    const logPath = path.join(process.cwd(), 'seed-pilots.log');
    fs.appendFileSync(logPath, logEntries.join('\n') + '\n');
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

runSeed();
