"""
VacaySpace Flask API Server
שרת Flask API עבור VacaySpace

Port: 5001 (Flask version - גרסת Flask)
Node.js version runs on port 5000
"""
from flask import Flask, jsonify, send_from_directory
from flask_cors import CORS
from routes import api
from models import init_db, seed_database
import os

app = Flask(__name__)
app.config['SECRET_KEY'] = os.environ.get('JWT_SECRET', 'your-secret-key-change-in-production')

# Enable CORS for both local and Replit domains
CORS(app, supports_credentials=True, origins=[
    'http://localhost:5001',
    'http://localhost:5000',
    'https://*.replit.dev',
    'https://*.riker.replit.dev'
], allow_headers=['Content-Type', 'Authorization'])

# Register blueprints
app.register_blueprint(api, url_prefix='/api')

# Serve uploaded images
@app.route('/api/uploads/<path:filename>')
def serve_upload(filename):
    """Serve uploaded vacation images - הגשת תמונות חופשות"""
    # Use images from Node.js version
    upload_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'server', 'uploads')
    if os.path.exists(os.path.join(upload_dir, filename)):
        return send_from_directory(upload_dir, filename)
    
    # Fallback to flask uploads
    flask_upload_dir = os.path.join(os.path.dirname(__file__), 'uploads')
    return send_from_directory(flask_upload_dir, filename)

# Health check endpoint
@app.route('/health')
def health_check():
    """Health check endpoint - בדיקת תקינות"""
    return jsonify({
        'status': 'healthy',
        'version': 'Flask 1.0.0',
        'message': 'VacaySpace Flask API is running on port 5001',
        'hebrew': 'שרת Flask פועל בהצלחה על פורט 5001'
    })

@app.route('/')
def index():
    """API Info - מידע על API"""
    return jsonify({
        'name': 'VacaySpace Flask API',
        'version': '1.0.0',
        'description': 'Flask backend with Hebrew validation support',
        'port': 5001,
        'endpoints': {
            'auth': '/api/auth/login, /api/auth/register, /api/auth/logout, /api/auth/me',
            'vacations': '/api/vacations',
            'likes': '/api/vacations/:id/like, /api/vacations/:id/unlike',
            'countries': '/api/countries',
            'hebrew_validation': '/api/validate-hebrew'
        },
        'features': [
            'JWT Authentication',
            'Role-based access control (admin/user)',
            'Hebrew text validation',
            'CRUD operations for vacations',
            'Like/Unlike functionality'
        ],
        'hebrew_features': [
            'אימות משתמש עם JWT',
            'בקרת גישה מבוססת תפקידים',
            'אימות תוכן בעברית',
            'ניהול חופשות (CRUD)',
            'מערכת לייקים'
        ]
    })

if __name__ == '__main__':
    # Initialize database
    print("Initializing Flask database...")
    init_db()
    seed_database()
    
    # Run Flask server on port 5001
    print("\n" + "="*60)
    print("🚀 VacaySpace Flask API Server Starting...")
    print("="*60)
    print(f"📍 URL: http://localhost:5001")
    print(f"🔧 Version: Flask 1.0.0")
    print(f"🌐 Features: JWT Auth + Hebrew Validation")
    print(f"📝 Hebrew Support: ✅ Enabled (תמיכה בעברית)")
    print("="*60)
    print("\n🔄 Node.js version is running on port 5000")
    print("🔄 גרסת Node.js רצה על פורט 5000")
    print("\n✨ Both servers can run simultaneously!")
    print("✨ שני השרתים יכולים לרוץ במקביל!\n")
    
    app.run(host='0.0.0.0', port=5001, debug=False)
