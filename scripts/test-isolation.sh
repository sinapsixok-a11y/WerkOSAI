#!/usr/bin/env bash
set -euo pipefail

# Check if jq is installed
if ! command -v jq &> /dev/null; then
  echo "❌ Error: jq no está instalado."
  exit 1
fi

API_URL="${API_URL:-https://werkos-ai-app.netlify.app/api/v1}"
TIMESTAMP=$(date +%s)

COLOR_GREEN='\033[0;32m'
COLOR_RED='\033[0;31m'
COLOR_NC='\033[0m'

echo "🧪 Iniciando Test de Auditoría de Aislamiento Multi-Tenant contra $API_URL..."
echo "------------------------------------------------------------------------"

EMAIL_A="tenant_a_${TIMESTAMP}@test.com"
EMAIL_B="tenant_b_${TIMESTAMP}@test.com"
PASS_A="PasswordTestA123!"
PASS_B="PasswordTestB123!"

# 1. Registrar Empresa A
echo "1️⃣  Registrando Empresa Tenant A ($EMAIL_A)..."
REG_A_RES=$(curl -s -X POST "${API_URL}/auth/register" \
  -H "Content-Type: application/json" \
  -d "{\"nombre_comercial\":\"Tenant A Test ${TIMESTAMP}\",\"owner_nombre\":\"Owner A\",\"owner_email\":\"${EMAIL_A}\",\"password\":\"${PASS_A}\"}")

TOKEN_A=$(echo "$REG_A_RES" | jq -r '.token // empty')
if [ -z "$TOKEN_A" ]; then
  echo -e "${COLOR_RED}❌ Falló registro/login de Tenant A: $REG_A_RES${COLOR_NC}"
  exit 1
fi
echo -e "${COLOR_GREEN}   ✓ Tenant A registrado y token JWT obtenido.${COLOR_NC}"

# 2. Registrar Empresa B
echo "2️⃣  Registrando Empresa Tenant B ($EMAIL_B)..."
REG_B_RES=$(curl -s -X POST "${API_URL}/auth/register" \
  -H "Content-Type: application/json" \
  -d "{\"nombre_comercial\":\"Tenant B Test ${TIMESTAMP}\",\"owner_nombre\":\"Owner B\",\"owner_email\":\"${EMAIL_B}\",\"password\":\"${PASS_B}\"}")

TOKEN_B=$(echo "$REG_B_RES" | jq -r '.token // empty')
if [ -z "$TOKEN_B" ]; then
  echo -e "${COLOR_RED}❌ Falló registro/login de Tenant B: $REG_B_RES${COLOR_NC}"
  exit 1
fi
echo -e "${COLOR_GREEN}   ✓ Tenant B registrado y token JWT obtenido.${COLOR_NC}"

# 3. Empresa A crea un contacto comercial confidencial
echo "3️⃣  Empresa A crea un contacto comercial confidencial..."
CONTACTO_A_RES=$(curl -s -X POST "${API_URL}/contactos" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${TOKEN_A}" \
  -d "{\"nombre\":\"Cliente Confidencial A\",\"apellido\":\"Nordelta\",\"telefono\":\"1140001111\",\"email\":\"confidencial_a_${TIMESTAMP}@cliente.com\",\"direccion\":\"Av. Libertador 100\",\"tipo_contacto\":\"cliente\"}")

CONTACTO_A_ID=$(echo "$CONTACTO_A_RES" | jq -r '.contacto.id // empty')
if [ -z "$CONTACTO_A_ID" ]; then
  echo -e "${COLOR_RED}❌ Falló creación de contacto en Tenant A: $CONTACTO_A_RES${COLOR_NC}"
  exit 1
fi
echo -e "${COLOR_GREEN}   ✓ Contacto ($CONTACTO_A_ID) creado para Tenant A.${COLOR_NC}"

# 4. Empresa B consulta su propia lista de contactos (NO debe contener el contacto de A)
echo "4️⃣  Empresa B consulta sus contactos para verificar aislamiento..."
CONTACTOS_B_RES=$(curl -s -X GET "${API_URL}/contactos" \
  -H "Authorization: Bearer ${TOKEN_B}")

EXISTS_IN_B=$(echo "$CONTACTOS_B_RES" | jq -r ".contactos[]? | select(.id == \"${CONTACTO_A_ID}\") | .id")

if [ -n "$EXISTS_IN_B" ]; then
  echo -e "${COLOR_RED}❌ FALLA CRÍTICA DE SEGURIDAD MULTI-TENANT: Tenant B puede ver el contacto $CONTACTO_A_ID de Tenant A.${COLOR_NC}"
  exit 1
else
  echo -e "${COLOR_GREEN}   ✓ Aislamiento verificado: Tenant B NO puede ver el contacto de Tenant A.${COLOR_NC}"
fi

# 5. Empresa A SÍ debe poder ver su propio contacto (Control Positivo)
echo "5️⃣  Empresa A verifica que SÍ puede ver su propio contacto (Control Positivo)..."
CONTACTOS_A_RES=$(curl -s -X GET "${API_URL}/contactos" \
  -H "Authorization: Bearer ${TOKEN_A}")

EXISTS_IN_A=$(echo "$CONTACTOS_A_RES" | jq -r ".contactos[]? | select(.id == \"${CONTACTO_A_ID}\") | .id")

if [ -z "$EXISTS_IN_A" ]; then
  echo -e "${COLOR_RED}❌ Control positivo falló: Tenant A no puede ver su propio contacto.${COLOR_NC}"
  exit 1
else
  echo -e "${COLOR_GREEN}   ✓ Control positivo OK: Tenant A ve su propio contacto.${COLOR_NC}"
fi

echo "------------------------------------------------------------------------"
echo -e "${COLOR_GREEN}✅ RESULTADO FINAL: PASSED (Aislamiento Multi-Tenant Verificado)${COLOR_NC}"

