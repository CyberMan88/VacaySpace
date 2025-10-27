#!/bin/sh
set -e

echo "Waiting for MySQL..."
while ! nc -z ${DB_HOST:-mysql} ${DB_PORT:-3306}; do
  sleep 1
done
echo "MySQL started"

echo "Starting Gunicorn..."
exec gunicorn app:app \
    --bind 0.0.0.0:5001 \
    --workers 2 \
    --timeout 60 \
    --access-logfile - \
    --error-logfile -
