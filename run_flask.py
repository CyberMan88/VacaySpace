#!/usr/bin/env python
"""
Simple Flask runner script
Запуск Flask сервера VacaySpace на порту 5001
"""
import sys
import os

# Add flask-backend to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'flask-backend'))

# Import and run
from app import app

if __name__ == '__main__':
    print("="*60)
    print("🚀 Starting Flask VacaySpace API Server...")
    print("="*60)
    print(f"📍 URL: http://0.0.0.0:5001")
    print(f"🔧 Version: Flask 1.0.0")
    print(f"📝 Hebrew Support: ✅ Enabled (תמיכה בעברית)")
    print("="*60)
    
    app.run(host='0.0.0.0', port=5001, debug=False, use_reloader=False)
