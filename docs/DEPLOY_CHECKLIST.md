# 🚀 GUÍA DE DESPLIEGUE Y PRODUCCIÓN — WERKOS AI

Esta guía contiene la lista de verificación y comandos paso a paso para el despliegue inicial y onboarding de los Tenants Piloto A y B.

---

## 1. Variables de Entorno en Netlify (Panel Dashboard)

Configurar las siguientes variables en **Netlify -> Site Settings -> Environment Variables**:

| Variable | Valor de Ejemplo | Scope | Secreto |
|---|---|---|---|
| `DATABASE_URL` | `postgres://postgres.[ref]:[pass]@aws-0-[region].pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1` | Functions + Builds | SÍ |
| `JWT_SECRET` | `WerkOS_SuperSecret_JWT_Key_2026_Prod_48Bytes_MinSec` | Functions + Builds | SÍ |
| `GEMINI_API_KEY` | `AIzaSy...` | Functions + Builds | SÍ |
| `NODE_ENV` | `production` | Functions + Builds | NO |
| `VITE_API_URL` | `https://werkos-ai-app.netlify.app/api` | Builds | NO |

---

## 2. Comando para Forzar el Despliegue en Producción

```bash
npx netlify deploy --build --prod
```

---

## 3. Confirmación del SHA en Netlify

1. Ir a **Netlify -> Deploys**.
2. Verificar que el deploy activo en `main` corresponda al commit `612776502faeb76f82c4f010e5330785c7a41851`.

---

## 4. Verificación Post-Deploy

Ejecutar desde la consola local para confirmar que la API Serverless responde correctamente en producción:

```bash
curl -i -X POST https://werkos-ai-app.netlify.app/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"","password":""}'
```

- **Respuesta esperada**: `HTTP 401` o `HTTP 400` con `{"success":false,"error":"..."}` en formato JSON.
- **Respuesta incorrecta**: `HTTP 200` con `<!DOCTYPE html>` (significa fallback a SPA estática por falta de routing en Function).

---

## 5. Ejecución del Seed para Pilotos A y B

Una vez corrida la migración DDL en Supabase SQL Editor:

```bash
DATABASE_URL="postgres://postgres.[ref]:[pass]@aws-0-[region].pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1" npx tsx src/db/seedPilots.ts
```

---

## 6. Procedimiento de Rollback (Restauración de Respaldo)

En caso de contingencia, restaurar el dump binario generado con `scripts/backup-db.sh`:

```bash
# Descomprimir el backup
gunzip -k backups/werkos_YYYYMMDD_HHMMSS.dump.gz

# Restaurar sobre Supabase en puerto de sesión 5432
pg_restore --clean --if-exists --no-owner --no-privileges -d "postgres://postgres.[ref]:[pass]@aws-0-[region].pooler.supabase.com:5432/postgres" backups/werkos_YYYYMMDD_HHMMSS.dump
```
