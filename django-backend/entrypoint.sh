#!/bin/sh
set -e

echo "Waiting for MySQL..."
while ! nc -z $DB_HOST $DB_PORT; do
  sleep 1
done
echo "MySQL started"

echo "Running migrations..."
python manage.py migrate --noinput

echo "Starting Gunicorn..."
exec gunicorn vacayspace_stats.wsgi:application \
    --bind 0.0.0.0:5002 \
    --workers 2 \
    --timeout 60 \
    --access-logfile - \
    --error-logfile -
