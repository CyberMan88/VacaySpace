#!/bin/bash
# Скрипт для поддержания Flask в работающем состоянии
while true; do
    echo "Starting Flask on port 5001..."
    cd flask-backend && python app.py
    echo "Flask stopped. Restarting in 2 seconds..."
    sleep 2
    cd ..
done
