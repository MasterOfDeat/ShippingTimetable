#!/bin/bash
set -euo pipefail

echo "Restoring schedules database..."

pg_restore \
  --username="$POSTGRES_USER" \
  --dbname="$POSTGRES_DB" \
  --no-owner \
  --no-privileges \
  --exit-on-error \
  /database/schedules.dump

echo "Database restored successfully."
