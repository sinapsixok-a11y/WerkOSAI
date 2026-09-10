#!/usr/bin/env bash
set -euo pipefail

# Check if pg_dump is installed
if ! command -v pg_dump &> /dev/null; then
  echo "❌ Error: pg_dump no está instalado en el sistema."
  exit 1
fi

# Check DATABASE_URL
if [ -z "${DATABASE_URL:-}" ]; then
  echo "❌ Error: La variable de entorno DATABASE_URL no está definida."
  exit 1
fi

BACKUP_NAME="${1:-werkos}"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_DIR="$(pwd)/backups"
mkdir -p "$BACKUP_DIR"

OUTPUT_FILE="${BACKUP_DIR}/${BACKUP_NAME}_${TIMESTAMP}.dump.gz"

# Convert transaction pooler URL (port 6543) to session/direct mode (port 5432) for pg_dump
SESSION_DB_URL=$(echo "$DATABASE_URL" | sed 's/:6543/:5432/g' | sed 's/[?&]pgbouncer=true//g' | sed 's/[?&]connection_limit=[0-9]*//g')

echo "📦 Iniciando respaldo de base de datos PostgreSQL en modo sesión..."
echo "📁 Destino: $OUTPUT_FILE"

pg_dump "$SESSION_DB_URL" \
  --format=custom \
  --no-owner \
  --no-privileges \
  --verbose | gzip > "$OUTPUT_FILE"

FILE_SIZE=$(du -h "$OUTPUT_FILE" | cut -f1)

echo "✅ Backup generado exitosamente!"
echo "📄 Archivo: $OUTPUT_FILE"
echo "📊 Tamaño: $FILE_SIZE"
